// SHOW ME MY RIVAL 2.0 - the Duel read from his body: everything he does to you. R.DuelFlow.hit, .aside, .parried, .clash, .dropP, .hand, .passes. Plan and bar: v2/DUEL_WATCH.md
// Stillness, ONE exact movement, and then the landscape answers. The sentence above a scene says what it is; what it is told by is the shape of the movement:
//   STRIKE  one line from high to low. He stays in it, and what is behind you pays          HIT.S
//   GUARD   he stands, and you break on him. He does not give way by a hand's breadth       HIT.G
//   FEINT   low and round, and he is behind you                                             HIT.F
//   KNEW    he had waited for exactly this (res.habit). No landscape, no noise, hardly a movement
// Each entry: { on: the hours it belongs to, null: also when you pressed nothing, f: fn* (c) }. None comes twice running, and of the others the one seen longest ago is next. res.as names one (for films).
// He was moving when you pressed: every scene begins in the lean he stands in, steel meets after c.l seconds, and the quarter of a second after it belongs to the sign (R.Sign): what fills the picture comes later.
(function (R) {
  'use strict';
  var DF = R.DuelFlow, DR = R.DuelRoom; if (!DF || !DR || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var G = R.Rig7, K = R.Grit.kit, M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, B5 = BONE[5], RED = Q.cloth, WOOD = Q.wood, OWN = { S: 'strike', G: 'guard', F: 'feint' };
  var HIT = { S: {}, G: {}, F: {} }, KNEW = {}, ASIDE = {}, PARRY = {}, CLASH = {}, DROP = {}, FREE = {}, HAND = {}, SEEN = {}, LAST = {}, tick = 0;
  var S, sc, k, st, cam, o, P, V, q, T = 0;

  // ------------------------------------------------------------------ choosing
  function pick(book, name, fits, as) {
    var id, best = null, bw = 1e9, w, n = 0, ok; if (as && book[as]) return as; for (id in book) if (fits(book[id])) n++;
    for (id in book) { ok = fits(book[id]); if (!ok || id === LAST[name] && n > 1) continue; w = (SEEN[name + id] || 0) + M.random() * 0.9; if (w < bw) { bw = w; best = id; } } return best;
  }
  function here(e) { return !e.on || e.on.indexOf(String(o.hour | 0)) >= 0; }

  // ------------------------------------------------------------------ the frame of every scene: its own pictures behind and before the bodies, its own clock, and nothing of it left afterwards
  // c: { res, l: seconds until steel meets, first: never seen yet, down: you stay on the ground after it }
  function bind(S0, sc0) { S = S0; sc = sc0; k = S.kit; st = S.st; cam = st.cam; o = S.o; P = S.P; V = S.V; }
  function* scene(S0, sc0, res, book, name, fits) {
    bind(S0, sc0); var id = pick(book, name, fits, res && res.as), b0 = st.behind, f0 = st.front, e0 = st.each, z0 = sc.wide, w0 = o.wind, own = q = { back: [], front: [], steps: [] }, c; T = 0; if (!id) return;
    c = { res: res || {}, first: !SEEN[name + id], down: !!(res && res.won === 'r' && (sc.F.over || res.ev && res.ev.indexOf('hand') >= 0)) }; SEEN[name + id] = ++tick; LAST[name] = id; c.l = !c.res.b ? 0.13 : !c.res.k ? 0.05 : c.res.when === 'blow' ? cl(c.res.b.hit - c.res.t, 0.05, 0.12) : 0.13;
    c.land = function () { if (c.hit) return false; c.hit = true; if (c.res.health) c.res.health(); return true; };
    st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); own.back.forEach(function (f) { f(g, ox, fy); }); }; st.front = function (g, ox, fy) { own.front.forEach(function (f) { f(g, ox, fy); }); if (f0) f0(g, ox, fy); };
    st.each = function (dt) { if (e0) e0(dt); T += dt; P.drift = V.drift = 0; own.steps.forEach(function (f) { f(dt); }); }; k.halt(P); k.halt(V); P.free = V.free = true;
    try { yield* book[id].f(c); c.land(); } finally {
      st.behind = b0 || null; st.front = f0 || null; st.each = e0 || null; o.part = null; o.wind = w0; o.shade = undefined; sc.wide = z0; k.ts(1); k.dark(0); k.black(0);
      [P, V].forEach(function (a) { a.y = 0; a.tint = a.trail = 0; a.haste = 1; a.hidden = a.airborne = a.sink = a.down = false; a.land = ''; a.carry = undefined; }); st.top = 'p';
    }
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sfx(n, p, v) { k.sfx(n, p || 1, v === undefined ? 1 : v); }
  function play(a, n, t, f0, f1) { k.play(a, n, t, f0, f1); }
  function go(a, x, t, e) { k.go(a, cl(x, 62, 298), t, e); }
  function eye(z, x, f) { cam.zf = M.max(1.16, z); cam.hold = x === undefined ? S.mid + 6 : x; cam.fast = f || 9; }      // 1.16: as far off as both are still found at arm's length, 1.5: as near as while he is read
  function jump(z, x) { eye(z, x); cam.zt = cl(1 + (z - 1) * 1.5, 1, 2); cam.foc = x; cam.look = 0; }                // a cut
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function light() { return o.hour === 2 ? INK : B5; }      // what can be seen before this sky, and what stands round it
  function dark() { return o.hour === 2 ? B5 : INK; }
  // you were in the middle of a blow of your own
  function yours(c, x) { var r = c.res.k; if (!r) return; k.cut(P, OWN[r], c.l + 0.07); if (x !== undefined) go(P, x, c.l, k.eOut); }
  // steel meets body. v: 0..1 how hard. The sounds of the blow itself belong to the sign
  function wound(c, v, up) {
    c.land(); st.top = 'r'; k.halt(P); k.halt(V); P.white = 50; P.hurt = 0.2; k.hold(0.05 + 0.05 * v); k.shake(1.5 + 3 * v); k.kick(-3 - 4 * v, up ? -4 : 3); k.punch(0.08 + 0.1 * v); k.blood(P.x, -28, 4 + 3 * v | 0, PI + 0.35); sfx('hit', 1 - 0.35 * v, 0.9); buzz([40]);
  }
  function dust(x, vx, n, step) { for (var i = 0; i < n; i++) k.puff(x + (vx < 0 ? -1 : 1) * i * (step || 12), vx * (1 - i * 0.12), i < 2); }
  function calm() { V.watch.hip = { S: 0, G: 0, F: 0 }; V.watch.sword = { S: 0, G: 0, F: 0 }; }
  function watch() { calm(); play(V, 'rk_watch'); }
  // both stand where the next stroke can begin: he gives you the room, you take your step. Or you stay where you lie
  function* home(c, sec, how) {
    var t = sec || 0.4; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = ''; V.flip = true; eye(c.down ? 1.3 : DF.ZOOM, c.down ? (P.x + V.x) / 2 : S.mid + 11, 5); sc.wide = sc.eyes ? 0 : sc.wide;
    if (c.down) { if (P.clip !== 'slam') play(P, 'slam', 0.34, 1, 4); play(V, 'stand', 0.3); yield 0.36; return; }
    P.flip = false; play(P, how || 'rise', t); go(P, S.mid - 31, t, k.eIO); if (M.abs(V.x - S.mid - 31) > 6) { play(V, 'walk'); go(V, S.mid + 31, t, k.eIO); yield t; } else yield t; watch(); play(P, 'idle', 0);
  }
  // you slide on your feet
  function* slide(x, t, clip) { k.halt(P); P.y = 0; P.airborne = false; play(P, clip || 'skid'); P.skid = t; go(P, x, t, k.eOut); k.puff(P.x + 6, -30, true); yield t * 0.5; k.puff(P.x + 6, -30, false); yield t * 0.5; }
  // you leave the floor and come down on your back
  function* thrown(x, h, t) { k.halt(P); play(P, 'launch', t); P.trail = t * 0.6; k.hop(P, cl(x, 74, 290), h, t); yield t; k.halt(P); P.y = 0; P.airborne = false; play(P, 'slam', 0.24, 1, 3); k.puff(P.x - 9, -60, true); k.puff(P.x + 9, 60, true); k.shake(3); k.kick(0, 4); sfx('land', 0.7); yield 0.24; }

  // ------------------------------------------------------------------ drawn by hand, on the grid of the picture
  function U() { return cam.zt > 1.45 ? 0.5 : 1; }
  function dot(g, c, x, y, w, h) { var u = U(); g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x / u) * u, M.round(y / u) * u, M.max(u, M.round(w / u) * u), M.max(u, M.round((h === undefined ? w : h) / u) * u)); }
  function bar(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / U())), i; for (i = 0; i <= n; i++) dot(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w); }
  function hash(i, j) { return R.Grit.h(i, j, 71); }
  function beat() { return 31 * (T * 6 % 3 | 0); }
  function out(u) { u = 1 - cl(u, 0, 1); return 1 - u * u * u; }
  function hill(t, up, stay, down) { return t < 0 ? 0 : t < up ? out(t / up) : t < up + stay ? 1 : 1 - cl((t - up - stay) / down, 0, 1); }
  // the picture of the place as it stands, to lay it down again another way
  var CP = null; function world(g) { var c = g.canvas; if (!CP) CP = document.createElement('canvas'); if (CP.width !== c.width || CP.height !== c.height) { CP.width = c.width; CP.height = c.height; } var z = CP.getContext('2d'); z.imageSmoothingEnabled = false; z.clearRect(0, 0, c.width, c.height); z.drawImage(c, 0, 0); g.imageSmoothingEnabled = false; return g.getTransform(); }
  function lay(g, m, x, y, w, h, tx, ty) { var a = m.a, X = M.max(0, x * a + m.e), Y = M.max(0, y * a + m.f), X1 = M.min(CP.width, (x + w) * a + m.e), Y1 = M.min(CP.height, (y + h) * a + m.f); if (X1 > X && Y1 > Y) g.drawImage(CP, X, Y, X1 - X, Y1 - Y, (X - m.e) / a + (tx || 0), (Y - m.f) / a + (ty || 0), (X1 - X) / a, (Y1 - Y) / a); }
  // sky, clouds or light open along a line, x, y its middle, a its angle: after `at` seconds, for `stay`, and shut again
  function opens(x, y, a, len, wide, at, stay, down) { var t0 = T + at, h = o.hour; q.steps.push(function () { var u = hill(T - t0, 0.09, stay, down || 0.4); o.part = u > 0 ? { x: x, y: y, a: a, len: len, wide: wide * (h === 2 ? 1.3 : 1), k: u } : null; }); }
  // the picture torn open from the top down to x on the ground, over sky and great sword alike: broad above, a point below. Behind it is what is not there at this hour: light, and at noon the night
  function gash(x, n, w, at, stay, down) {
    var t0 = T + at; q.back.push(function (g, ox, fy) { var u = hill(T - t0, 0.08, stay, down), y, h, X, W, a, v = beat(), i, l = light(), d = dark(); if (u <= 0) return;
      for (y = -40; y < fy + 3; y++) { h = (fy + 3 - y) / 290; X = x - ox + (fy + 3 - y) * n + h * h * 26; W = (1.5 + w * M.pow(h, 0.8)) * u; a = (K.big(y, v, 9) - 0.5) * 7 * h; dot(g, d, X - W / 2 + a - 3, y, W + 6, 1); dot(g, l, X - W / 2 + a, y, W, 1); if (W > 9) { dot(g, o.hour === 2 ? Q.night[2] : RED[4], X - W / 2 + a, y, 1.5 + 2 * K.st(y, v), 1); if (K.st(y * 3, 5) > 0.86) dot(g, o.hour === 2 ? B5 : BONE[3], X + (hash(y, 2) - 0.5) * W * 0.8, y, o.hour === 2 ? 1 : W * 0.3, 1); } }
      for (i = 0; i < 26; i++) { W = (34 + 46 * hash(i, 1)) * u * (1 - (i % 9) / 11); dot(g, l, x - ox - W / 2 + (hash(i, 4) - 0.5) * 30, fy + 3 + (i % 9) * 2, W * hash(i, 5), 1); } });      // and it lies on the ground under you both
  }
  // the blades of the field ring, one after the other, outwards from x: each catches the light for a moment. Only where there is a field of them (hour 0)
  function wave(x, at) {
    var t0 = T + at, n = 9, i; for (i = 0; i < 6; i++) (function (i) { var on = false; q.steps.push(function () { if (!on && T > t0 + i * 0.075) { on = true; sfx('glass_clink', 0.55 + i * 0.12, 0.7 - i * 0.07); } }); })(i);
    q.back.push(function (g, ox, fy) { var s, j, t, l, X; for (s = -1; s < 2; s += 2) for (j = 0; j < n; j++) { t = T - t0 - j * 0.05; if (t < 0 || t > 0.42) continue; l = (26 + 42 * hash(j, s + 5)) * M.min(1, t * 22) * (t > 0.24 ? 1 - (t - 0.24) / 0.24 : 1); X = x - ox + s * (13 + j * 14 + hash(j, 3) * 9) + (t < 0.2 ? M.sin(t * 90) * 0.8 : 0); dot(g, INK, X - 2, fy - 5 - l, 5, l); dot(g, B5, X - 0.5, fy - 6 - l, t < 0.12 ? 4 : 2, l); dot(g, INK, X - 7, fy - 7 - l * 0.76, 16, 4); dot(g, B5, X - 6, fy - 6 - l * 0.76, 14, 2); } });
  }
  // the ground stands up in slabs. l: [x, height, width, lean, when]
  function slabs(l, stay) {
    var t0 = T; q.back.push(function (g, ox, fy) { l.forEach(function (s, n) { var t = T - t0 - s[4], u = hill(t, 0.09, stay, 0.3), h = s[1] * u, j, w, x, e = light(); if (h < 1) return; if (!s.on) { s.on = 1; k.puff(s[0], s[3] * 40, true); sfx('stone', 0.6 + hash(n, 2) * 0.5, 0.55); }
      for (j = 0; j < h; j++) { w = s[2] * (1 - 0.8 * M.pow(j / s[1], 1.8)) + (hash(j >> 2, n) - 0.5) * 3; x = s[0] - ox + s[3] * j - w / 2; dot(g, INK, x - 1.5, fy + 2 - j, w + 3, 1); if (hash(j >> 1, n + 40) > 0.1) dot(g, o.hour === 2 ? BONE[3] : e, x + (s[3] < 0 ? 0 : w - 2), fy + 2 - j, 2 + (hash(j >> 2, n + 3) > 0.6 ? 1.5 : 0), 1); if (hash(j >> 1, n + 9) > 0.62) dot(g, BONE[2], x + w * (0.25 + 0.3 * hash(j, n)), fy + 2 - j, w * 0.35, 1); } dot(g, e, s[0] - ox + s[3] * h - s[2] * 0.22, fy + 1 - h, s[2] * 0.45, 1); }); });
  }
  // one long clean line in the air, there at once and gone in a breath. Never more than one in a scene
  function edge(x0, y0, x1, y1, w, sec, at) { var t0 = T + (at || 0); q.front.push(function (g, ox, fy) { var t = (T - t0) / sec, i, n = 60, u, W; if (t < 0 || t > 1) return; for (i = M.floor(n * M.max(0, t * 2 - 1)); i <= n; i++) { u = i / n; W = w * M.sin(PI * (0.06 + 0.88 * u)) * (1 - t * 0.7); dot(g, dark(), x0 + (x1 - x0) * u - ox - W / 2 - 1, fy + y0 + (y1 - y0) * u - W / 2 - 1, M.abs(x1 - x0) / n + W + 2, M.abs(y1 - y0) / n + W + 2); } for (i = M.floor(n * M.max(0, t * 2 - 1)); i <= n; i++) { u = i / n; W = w * M.sin(PI * (0.06 + 0.88 * u)) * (1 - t * 0.7); dot(g, light(), x0 + (x1 - x0) * u - ox - W / 2, fy + y0 + (y1 - y0) * u - W / 2, M.abs(x1 - x0) / n + W, M.abs(y1 - y0) / n + W); } }); }
  // what goes over the plain when something has gone out of it: long low strokes, away from x
  function gale(x, d, at, sec, hi) {
    var t0 = T + at; q.back.push(function (g, ox, fy) { var t = (T - t0) / sec, i, j, X, Y, l, u; if (t < 0 || t > 1) return; for (i = 0; i < 44; i++) { u = t * (1.5 + hash(i, 1)) - hash(i, 2) * 0.35; if (u < 0 || u > 1.2) continue; X = x - ox + d * (10 + u * 120); Y = fy - 3 - hash(i, 3) * (hi || 60) * (0.15 + u); l = (30 + 70 * hash(i, 4)) * (1 - t * 0.5); for (j = 0; j < l; j += 2) if (K.st(i * 37 + j, i * 5 + beat()) > 0.26) { dot(g, i % 3 ? light() : dark(), X - d * j, Y - (hi > 90 ? j * hash(i, 3) * -0.45 : 0), 2, i % 4 ? 2 : 4 * (1 - j / l) + 1); } } });
  }
  // a blade with its hilt at x, y and its point at angle a (0 ahead, -PI/2 up). mine: yours, with a strip of brown
  function sword(g, x, y, a, len, mine, lag) {
    var c = M.cos(a), s = M.sin(a), i, w = mine ? 2 : 2.4, z = mine ? WOOD : RED, u, p; bar(g, INK, x, y, x + c * len, y + s * len, w + 2); bar(g, INK, x, y, x - c * 8, y - s * 8, 3.4); bar(g, BONE[4], x + c * 2, y + s * 2, x + c * len, y + s * len, w); bar(g, B5, x + c * 4, y + s * 4, x + c * len * 0.96, y + s * len * 0.96, 1);
    bar(g, INK, x - s * 5, y + c * 5, x + s * 5, y - c * 5, 3.4); bar(g, BONE[4], x - s * 4, y + c * 4, x + s * 4, y - c * 4, 1.6); for (i = 0; i < 9; i++) { p = i / 9; u = M.sin(T * 13 - i * 0.7) * (1 + p * 2); dot(g, i & 1 ? z[3] : z[4], x - c * 8 + (lag ? lag[0] : 0) * p + u * M.abs(s), y - s * 8 + (lag ? lag[1] : 9) * p + u * M.abs(c), 2.4 - p); }
  }
  // his outline, as tall as z says, on whatever stands behind: read off his own picture (Z: a second he, who moves by himself)
  function giant(g, Z, X, fy, z, c) {
    var s, w, d, r, j, y, x, on, gap, a, b, W = G, v = beat(); W.advance(Z, st.clock); s = W.stateOf(Z); if (!s.raw || !(s.rx1 >= s.rx0)) return; w = s.rx1 - s.rx0 + 1; d = s.d; g.fillStyle = R.Pal.hex[c];
    for (r = 0; r < fy + 4; r++) { j = M.round(W.Y0 - r / z * d - s.ry0); if (j < 0) break; if (j > s.ry1 - s.ry0) continue; on = -1; gap = 0; for (x = 0; x <= w; x++) if (x < w && s.raw[j * w + x]) { if (on < 0) on = x; gap = 0; } else if (on >= 0 && (++gap > d || x === w)) { a = -(on + s.rx0 - W.X0) / d * z; b = -(x - gap + 1 + s.rx0 - W.X0) / d * z; if (a > b) { y = a; a = b; b = y; } a += (K.fl(r, v) - 0.5) * 3; b += (K.fl(r, v + 60) - 0.5) * 3; if (b > a) g.fillRect(M.round(X + a), fy - r, M.max(1, M.round(b - a)), 1); on = -1; gap = 0; } }
  }
  function clip(n, dur, opt, his, mine) { opt.quiet = true; G.clip(n, dur, opt); G.POSE.rival[n] = his || G.POSE.rival.stand.slice(0, 1); G.POSE.player[n] = mine || G.POSE.player.stand.slice(0, 1); }

  // ================================================================== STRIKE: one line from high to low
  function down(c, l) { yours(c); k.cut(V, 'strike', c.l); go(V, P.x + (l || 40), c.l, k.eIn); }
  // His blade comes down once, and above you the sky comes apart along the same line.
  HIT.S.heaven = { f: function* (c) {
    down(c); yield c.l; wound(c, 1); play(P, 'gutted', 0.16); go(P, P.x - 5, 0.2); eye(1, S.mid - 4); var x = P.x + 18; edge(x + 34, -210, x - 26, 0, 3, 0.2, 0.17); gash(P.x - 2, 0.3, 46, 0.2, c.first ? 0.8 : 0.46, 0.3);
    yield 0.22; sfx('screen_cut', 0.6); sfx('gust', 0.5, 0.9); k.shake(2); o.wind = -0.7; play(P, 'du_down', 0.5, 0, 1); yield c.first ? 0.95 : 0.55; sfx('stone', 0.4, 0.5); play(V, 'land', 0.3); yield 0.14; yield* home(c, 0.44);
  } };
  // The cut is over. Then the ground stands up along it, from his feet under yours and out over the plain.
  HIT.S.plain = { on: '013', f: function* (c) {
    down(c); yield c.l; wound(c, 0.8); play(P, 'stagger', 0.3, 0, 1); go(P, P.x - 6, 0.2); eye(1.16, S.mid - 46); yield 0.2; k.shake(5); sfx('door_burst', 0.6, 0.9); buzz([30]); var i, l = [], x = P.x + 12; for (i = 0; i < 9; i++) l.push([x - i * 15 - hash(i, 1) * 4, 34 + i * 14 + hash(i, 2) * 26, 11 + i * 1.5, -0.26 - 0.08 * hash(i, 3), i * 0.03]); slabs(l, c.first ? 0.5 : 0.28); o.cuts.push(20, V.x - 20); if (o.cuts.length > 10) o.cuts.splice(0, 2);
    yield* thrown(P.x - 20, 46, 0.46); yield c.first ? 0.2 : 0.06; play(V, 'land', 0.3); yield* home(c, 0.46);
  } };
  // The picture itself is cut. What lies left of the line slides down along it, sky, horizon and all, stands still, and shuts.
  HIT.S.slip = { f: function* (c) {
    down(c); yield c.l; wound(c, 0.9); var r = { s: 0, v: 0, to: 0 }, x = P.x + 20, n = 0.42; k.pose(P, 'gutted', 1); eye(1, S.mid - 4);
    q.steps.push(function (dt) { r.v = r.to ? r.v + dt * 330 : 0; r.s = r.to ? M.min(44, r.s + r.v * dt) : M.max(0, r.s - dt * 260); });
    q.back.push(function (g, ox, fy) { var y, X, m, h = 3, z = r.s, v = beat(), X0 = x - ox; if (T < c.l + 0.16) return; if (z > 0.4) { m = world(g); for (y = 0; y < fy + 60; y += h) { X = X0 + (fy - y) * n; if (X > 0) { lay(g, m, 0, y - z, X + n * z, h, -n * z, z); } } R.Lens7.place(true); } if (z > 0.4 || r.to) for (y = 0; y < fy + 60; y++) { X = X0 + (fy - y) * n + (K.fl(y, v) - 0.5) * 2; dot(g, dark(), X - 3 - z * 0.05, y, 6 + z * 0.12, 1); if (K.st(y * 2, v) > 0.12) dot(g, light(), X - 1 - z * 0.05, y, 2 + z * 0.12, 1); } });
    yield 0.17; r.to = 1; sfx('hunt_silence', 1, 0.5); sfx('stone', 0.35, 1); yield 0.3; k.shake(1.5); play(P, 'slam', 0.4, 0, 2); yield c.first ? 0.55 : 0.2; r.to = 0; yield 0.17; sfx('door_burst', 0.45, 0.7); k.shake(4); k.kick(3, 0); play(V, 'land', 0.3); yield 0.12; yield* home(c, 0.44);
  } };
  // He has cut. And behind him, as tall as the sky, his own shape lifts its blade and does it once more, slower.
  HIT.S.giant = { on: '12', f: function* (c) {
    down(c, 44); yield c.l; wound(c, 0.7); play(P, 'gutted', 0.24); go(P, P.x - 8, 0.24); eye(1, S.mid); var Z = Object.assign({}, V, { rig7: null, hidden: false, y: 0, x: 0, px: 0, trail: 0, pre: 0, rate: 1, t: 0, watch: null }), r = { u: 0, z: 2.5 }; k.pose(Z, 'strike', 0);
    q.steps.push(function (dt) { r.u = M.min(1, r.u + dt * 7); Z.t += dt * 1000 * (Z.pre > 0 && Z.t < Z.pre ? Z.rate : 1); }); q.back.push(function (g, ox, fy) { if (r.gone) return; giant(g, Z, V.x + 22 - ox, fy + M.round((1 - r.u) * 120), r.z, INK); });
    yield 0.24; sfx('hunt_breath', 0.5, 0.6); yield c.first ? 0.3 : 0.12; k.cut(Z, 'strike', 0.13); sfx('whoosh_s', 0.35, 1); yield 0.13; k.hold(0.08); k.shake(7); k.kick(-4, 9); sfx('slam', 0.45, 1); sfx('thunder', 0.8, 0.6); buzz([50]); P.white = 40; dust(P.x - 6, -90, 5, 16); dust(P.x + 14, 60, 3, 14); slabs([[P.x - 20, 26, 12, -0.5, 0], [P.x + 12, 20, 10, 0.5, 0.02], [P.x - 40, 34, 14, -0.6, 0.05]], 0.2);
    yield* thrown(P.x - 22, 40, 0.36); q.steps.push(function (dt) { r.u = M.max(0, r.u - dt * 13); if (r.u <= 0) r.gone = true; }); yield 0.1; play(V, 'land', 0.24); yield* home(c, 0.46);
  } };
  // He had waited for it: he does not strike, he lets the blade sink, and you are already under it. Nothing answers. He lifts it off you.
  KNEW.S = { f: function* (c) {
    var r = c.res.k; if (r) { k.cut(P, OWN[r], c.l + 0.1); go(P, V.x - 37, c.l, k.eIn); } V.watch.sword = { S: 1, G: 0, F: 0 }; k.cut(V, 'dw_sink', c.l); yield c.l; c.land(); st.top = 'r'; P.white = 40; P.hurt = 0.12; k.hold(0.12); k.blood(P.x, -26, 3, PI / 2); sfx('silence', 1, 1); buzz([20]); play(P, 'gutted', 0.3); eye(1.6, P.x + 18, 4);
    yield 0.42; play(P, 'du_down', 0.5, 0, 1); sfx('step', 0.6, 0.6); yield 0.52; play(V, 'dw_sink', 0.34, 1, 0); sfx('draw', 0.7, 0.3); yield 0.3; yield* home(c, 0.46);
  } };
  // one hand, the arm hardly out, the blade let down as a barrier is let down
  clip('dw_sink', [200, 900, 900], { contact: 1, fast: 0.06 }, [{ h: [0, 16.6], n: [0, 28], b: 0.3, f: [4, 0], g: [-3, 0], a: [7, 30], s: 70, o: [2.6, 15], r: -4 }, { h: [0, 16.4], n: [0.8, 27.6], b: 0, f: [4.4, 0], g: [-3, 0], a: [13, 21], s: -8, o: [2.6, 15], r: -12 }, { h: [0, 16.4], n: [0.8, 27.5], b: 0, f: [4.4, 0], g: [-3, 0], a: [13, 20.8], s: -9, o: [2.6, 15], r: -14 }]);

  // ================================================================== GUARD: he stands, and you break on him
  // he: what he stands in. You run onto it, whatever you were about to do
  function stands(c, how, at) { k.cut(V, how || 'guard', M.max(0.05, c.l)); if (c.res.k) { k.cut(P, c.res.k === 'S' ? 'strike' : c.res.k === 'G' ? 'pommel' : 'feint', c.l); go(P, V.x - (at || 40), c.l, k.eIn); } else go(V, P.x + (at || 40), c.l, k.eIn); }
  // All that your blow weighed goes through him and out over the plain behind. He has not moved.
  HIT.G.wind = { f: function* (c) {
    stands(c); yield c.l; wound(c, 0.5); play(P, 'lock', 0.2); eye(1.16, V.x - 6); if (o.hour === 2) opens(V.x + 30, -70, 0.05, 330, 46, 0.22, c.first ? 0.7 : 0.4, 0.5); yield 0.18; gale(V.x - 4, 1, 0, c.first ? 0.9 : 0.65, 190); o.wind = 1; sfx('gust', 0.45, 1); sfx('door_burst', 0.8, 0.4); dust(V.x + 12, 110, 7, 13); k.shake(3); if (o.hour === 0) wave(V.x + 40, 0.12); yield 0.14;      // and what it did to you comes last
    sfx('shove', 0.7, 0.8); yield* slide(P.x - 24, 0.42, 'skid'); play(P, 'kneel', 0.2); sfx('step', 0.7, 0.7); yield c.first ? 0.3 : 0.08; yield* home(c, 0.44);
  } };
  // You have struck him, and the great sword answers, as tall as the sky. It goes up your arms.
  HIT.G.bell = { on: '023', f: function* (c) {
    stands(c); yield c.l; wound(c, 0.4); play(P, 'lock', 0.3); eye(1, S.mid + 2); var r = { t: 0, x: P.x };
    q.steps.push(function (dt) { r.t += dt; if (r.on) { r.t2 = (r.t2 || 0) + dt; o.ring = M.max(o.ring, 1 - r.t2); } if (r.j) P.x = P.px = r.x + (M.sin(r.t * 95) > 0 ? 1.5 : -1.5); }); r.j = 1;
    q.back.push(function (g, ox, fy) { if (!r.on) return; var e = 6 * (1 - r.t2 / 0.8), y, m; if (e < 0.6) return; m = world(g); for (y = 0; y < fy; y += 4) lay(g, m, 0, y, 180, M.min(4, fy - y), M.round(M.sin(y * 0.1 - r.t2 * 44) * e), 0); R.Lens7.place(true); });
    yield 0.2; r.on = 1; sfx('big_bell', 0.45, 1); sfx('toll', 0.6, 0.7); k.shake(3); k.ring(V.x - 14, -34, 130, 1, 0.5, light(), 4); yield 0.2; k.ring(V.x - 14, -34, 130, 1, 0.5, light(), 3); r.j = 0; sfx('shove', 0.6); yield* thrown(P.x - 26, 26, 0.4); yield c.first ? 0.35 : 0.08; yield* home(c, 0.44);
  } };
  // He lets his point down into the ground. Round him it stands up like a crown, with you on it.
  HIT.G.crown = { on: '013', f: function* (c) {
    stands(c, 'guard', 38); yield c.l; wound(c, 0.5); play(P, 'lock', 0.2); play(V, 'du_plant', 0.3, 1, 1); eye(1.16, V.x - 14); yield 0.2; play(V, 'du_plant', 0.09, 2, 3); yield 0.05; k.hold(0.06); k.shake(6); k.kick(0, 8); sfx('stone', 0.5); sfx('door_burst', 0.6, 0.8); buzz([40]);
    slabs([[V.x - 27, 66, 17, -0.3, 0], [V.x + 27, 58, 16, 0.3, 0.01], [V.x - 45, 92, 20, -0.4, 0.04], [V.x + 45, 104, 21, 0.38, 0.05], [V.x - 66, 74, 18, -0.55, 0.08], [V.x + 66, 80, 19, 0.52, 0.09]], c.first ? 0.6 : 0.32); yield 0.03; yield* thrown(V.x - 78, 58, 0.46); yield c.first ? 0.25 : 0.06; play(V, 'stand', 0.3); yield* home(c, 0.46);
  } };
  // Three times you strike, and he looks at you over his blade. Then he turns his wrist, and all three come back at once.
  HIT.G.echo = { f: function* (c) {
    var i, x; stands(c, 'guard'); yield c.l; c.land(); st.top = 'r'; k.hold(0.05); k.shake(2); sfx('clang', 0.8, 0.6); k.spark(V.x - 18, -34, 7, PI, 1.8, 170, B5, BONE[4]); eye(1.3, S.mid + 2); x = V.x - 40; yield 0.1;
    for (i = 0; i < 2; i++) { k.cut(P, i ? 'strike' : 'slash2', 0.11); go(P, x - 5, 0.05); yield 0.06; go(P, x, 0.05); yield 0.05; sfx('parry', 1.25 + i * 0.12, 0.6); k.spark(V.x - 18, i ? -40 : -24, 5, PI, 1.6, 140, B5, BONE[4]); k.shake(1); yield 0.07; }
    sfx('silence', 1, 0.8); yield c.first ? 0.28 : 0.12; k.cut(V, 'parry', 0.04); yield 0.04; P.white = 50; P.hurt = 0.2; k.hold(0.08); k.shake(5); k.kick(-9, 0); buzz([15, 20, 15, 20, 30]); for (i = 0; i < 3; i++) { x = [-44, -30, -14][i]; edge(V.x - 10, x + 3, P.x - 74 - i * 16, x - 3 + i * 3, 4, 0.3, i * 0.03); sfx('cut_big', 0.8 + i * 0.16, 0.8); } o.wind = -1; gale(P.x + 12, -1, 0.05, 0.5, 50); k.blood(P.x, -28, 5, PI);
    yield* thrown(P.x - 30, 13, 0.32); yield 0.08; yield* home(c, 0.46);
  } };
  // He comes to you with his blade before him like a door, and goes on walking.
  HIT.G.door = { null: true, f: function* (c) {
    stands(c, 'guard', 36); yield c.l; wound(c, 0.6); var i, x; eye(1.25, P.x + 10); play(P, 'pushed', 0.3, 0, 1); yield 0.14; play(V, 'dw_door'); for (i = 0; i < 3; i++) { x = P.x - 13; sfx('hunt_step', 0.6 + i * 0.05, 0.9); k.shake(2.4); k.kick(-2, 3); go(V, V.x - 13, 0.12, k.eOut); go(P, x, 0.12, k.eOut); P.skid = 0.2; k.puff(P.x + 5, -40, true); k.ring(V.x, 0, 26 + i * 12, 0.18, 0.24, light(), 3); yield 0.19; }
    eye(1.05, S.mid - 14); sfx('shove', 0.6); yield* slide(P.x - 20, 0.24, 'stagger'); play(P, 'kneel', 0.2); yield c.first ? 0.3 : 0.12; yield* home(c, 0.5);
  } };
  clip('dw_door', [200, 200], { loop: true, fast: 0.08 }, [{ h: [1, 15], n: [3, 26], b: -0.3, f: [8, 0], g: [-7, 0], a: [12, 21], s: 90, o: [11, 25], of: 1, r: -8 }, { h: [1, 15.4], n: [2.6, 26.4], b: -0.3, f: [2, 1], g: [-3, 0], a: [12, 21.4], s: 90, o: [11, 25.4], of: 1, r: -8 }]);
  // He had waited for it: his blade stays with its point on the ground. He lays his open hand on your chest, and there you end.
  KNEW.G = { f: function* (c) {
    var x = V.x - 31; k.cut(V, 'dw_palm', c.l); k.cut(P, c.res.k ? OWN[c.res.k] : 'stagger', c.l + 0.12); go(P, x, c.l, k.eIn); yield c.l; c.land(); st.top = 'r'; k.halt(P); P.hurt = 0.1; P.white = 30; k.hold(0.13); sfx('silence', 1, 1); sfx('hunt_step', 1.1, 0.5); buzz([20]); play(P, 'bentback', 0.12, 0, 0); eye(1.6, P.x + 17, 4);
    yield 0.5; play(P, 'pushed', 0.6, 0, 3); go(P, P.x - 11, 0.5, k.eIO); play(V, 'dw_palm', 0.3, 2, 2); sfx('step', 0.6, 0.5); yield 0.34; play(P, 'du_down', 0.34, 0, 1); yield 0.36; yield* home(c, 0.46);
  } };
  clip('dw_palm', [160, 1200, 1200], { contact: 1, fast: 0.05 }, [{ h: [0, 17], n: [0, 28.4], f: [4, 0], g: [-3, 0], a: [-6, 15], s: 236, o: [7, 20], of: 1, fg: 1, r: 0 }, { h: [0.4, 16.8], n: [1, 28.2], f: [5, 0], g: [-4, 0], a: [-6, 15], s: 236, o: [17, 19.4], of: 1, fg: 1, r: -10 }, { h: [0.4, 16.8], n: [1.4, 28], f: [5, 0], g: [-4, 0], a: [-6, 15], s: 236, o: [18.4, 18.8], of: 1, fg: 1, r: -14 }]);

  // ================================================================== FEINT: low and round, and he is behind you
  function guardUp(c) { var r = c.res.k; eye(1.4, P.x, 14); if (r) k.cut(P, r === 'G' ? 'parry' : OWN[r], r === 'G' ? 0 : c.l + 0.08); }
  // from behind you, past you, to where he stood: by his own steps, and he does not look down at you
  function* past(c, sec) { st.top = 'p'; V.flip = false; eye(c.down ? 1.3 : DF.ZOOM, c.down ? S.mid : S.mid + 11, 4); play(V, 'walk'); go(V, S.mid + 31, sec, k.eLin); for (var i = 0; i < 3; i++) { sfx('step', 0.6 + (i & 1) * 0.06, 0.5); yield sec / 3; if (i === 1 && !c.down) { play(P, 'rise', sec / 3 + 0.2); P.flip = false; go(P, S.mid - 31, sec / 3 + 0.18, k.eIO); } } V.flip = true; watch(); if (!c.down) yield 0.2; }
  // He goes round you once. His point draws the ring in the ground, and he is back in his place before it closes.
  HIT.F.ring = { on: '013', f: function* (c) {
    var x = P.x + 2, r = { a: 0, to: 1.05, v: 0 }, rx = 40, ry = 9, w = 0; guardUp(c); k.cut(V, 'du_low', c.l * 0.5); V.trail = 0.4;
    // a: how far round he is. 0 before you, PI behind you, 2 PI before you again. While he is farther off than you he is behind you in the picture too
    q.steps.push(function (dt) { if (r.a < 2 * PI) { r.a = M.min(2 * PI, r.a + dt * r.v); V.x = V.px = x + M.cos(r.a) * rx; V.y = -M.max(0, M.sin(r.a) * ry); st.top = M.sin(r.a) > 0 ? 'p' : 'r'; V.flip = M.sin(r.a) >= -0.02 && r.a < PI || r.a >= 2 * PI; } else if (r.done === undefined) { r.done = T; V.y = 0; } });
    q.back.push(function (g, ox, fy) { ellipse(g, x - ox, fy + 3, rx, ry, M.max(0, r.b || 0), r.a, true, r.done); }); q.front.push(function (g, ox, fy) { ellipse(g, x - ox, fy + 3, rx, ry, M.max(0, r.b || 0), r.a, false, r.done); });
    r.v = PI / c.l; sfx('whoosh_f', 0.8, 0.9); yield c.l; wound(c, 0.6); P.trail = 0; play(P, 'twisted', 0.24); r.v = PI / 0.17; eye(1.2, x + 12); yield 0.2; play(V, 'crouchland', 0.5, 1, 3); V.flip = true; sfx('stone', 0.9, 0.5); play(P, 'du_down', 0.3, 0, 1); k.shake(3); sfx('gust', 0.7, 0.8); sc.wide = 0;
    yield c.first ? 0.62 : 0.34; play(V, 'stand', 0.3); yield* home(c, 0.46);
    function ellipse(g, X, Y, a, b, from, to, far, done) { var i, n = 120, u, s, h = done !== undefined ? 46 * hill(T - done, 0.1, 0.18, 0.3) : 0, e, y, xx, j, w; for (i = 0; i < n; i++) { u = i / n * 2 * PI; if (u > to) break; s = M.sin(u); if (far !== s > 0) continue; xx = X + M.cos(u) * a; y = Y - s * b;
      e = i % 3 ? 0 : h * (0.2 + 0.95 * hash(i, 7)); for (j = 0; j < e; j++) { w = 5.5 * (1 - j / e) + 1; dot(g, INK, xx + M.cos(u) * j * 0.3 - w / 2 - 1, y - j, w + 2, 1); dot(g, light(), xx + M.cos(u) * j * 0.3 - w / 2, y - j, M.max(1, w * 0.4), 1); } dot(g, INK, xx - 1, y - 1, 4, 3); dot(g, light(), xx, y, 2.4, 1); } }
  } };
  // One low line. He stands behind you with his back to yours, and puts his blade away. Then, all along the edge of the world, it rings.
  HIT.F.passage = { f: function* (c) {
    var x = P.x; guardUp(c); k.cut(V, 'du_low', c.l); V.trail = 0.3; go(V, x - 46, c.l + 0.02, k.eIn); sfx('dash', 1.1, 0.6); yield c.l; c.land(); V.flip = true; st.top = 'r'; k.hold(0.05); edge(S.mid + 44, -9, x - 74, -7, 3, 0.26); eye(1, x - 16); play(V, 'iaidraw', 0.3, 3, 4); yield 0.24; play(V, 'sheathe', 0.7, 0, 4); yield c.first ? 0.3 : 0.12;      // nothing has happened to you yet
    P.white = 50; P.hurt = 0.2; k.blood(P.x, -22, 7, 0); k.hold(0.08); sfx('cut_big', 1.1); k.shake(2.5); buzz([40]); play(P, 'gutted', 0.3); if (!o.hour) wave(x - 6, 0.03); else opens(S.mid, o.hour === 1 ? -26 : -60, 0.02, 340, 13, 0.05, 0.4, 0.3); yield c.first ? 0.45 : 0.25; if (c.down) play(P, 'slam', 0.4, 0, 4); else play(P, 'du_down', 0.3, 0, 1); sfx('step', 0.6, 0.7); yield 0.24; yield* past(c, 0.72);
  } };
  // You hold your guard against him. But that is only his outline, and it stands there a moment longer than he did.
  HIT.F.outline = { f: function* (c) {
    var x = P.x, a = o.hour === 0 || o.hour === 3 ? B5 : INK; guardUp(c); calm(); k.hole(V, a, c.l + (c.first ? 0.95 : 0.66)); V.hidden = true; sfx('whoosh_f', 1.1, 0.7); yield c.l * 0.7; V.hidden = false; V.x = V.px = x - 40; V.flip = false; play(V, 'slash2', 0.05, 1, 2); yield c.l * 0.3; wound(c, 0.6); k.kick(6, 0); play(V, 'slash2', 0.1, 3, 4); play(P, 'stagger', 0.3, 0, 1); go(P, x + 9, 0.16); eye(1.3, x + 14);
    yield c.first ? 0.6 : 0.34; sfx('gust', 0.9, 0.6); gale(S.mid + 26, 1, 0, 0.5, 60); play(P, 'du_down', 0.3, 0, 1); yield 0.3; yield* past(c, 0.7);
  } };
  // He steps off the edge of the world. It goes along under your feet, and comes up behind you.
  HIT.F.under = { on: '12', f: function* (c) {
    var x = P.x; guardUp(c); play(V, 'tell_F', c.l * 0.4, 1, 2); V.sink = true; st.top = 'r'; k.lift(V, 70, c.l * 0.5, k.eIn); sfx('whoosh_s', 0.6, 0.6); yield c.l * 0.55; V.x = V.px = x - 34; V.flip = false; V.y = 60; k.cut(V, 'uppercut', c.l * 0.45); k.lift(V, -26, c.l * 0.45, k.eOut); yield c.l * 0.45; wound(c, 0.7, true); V.sink = false; V.trail = 0.3; k.lift(V, -58, 0.16, k.eOut); eye(1, S.mid - 8); opens(x - 30, -60, PI / 2 - 0.12, 300, 30, 0.2, c.first ? 0.5 : 0.3, 0.4);
    play(P, 'launch', 0.4); k.hop(P, x + 18, 34, 0.5); yield 0.17; k.hop(V, S.mid + 31, 34, 0.42); play(V, 'flip', 0.4); sfx('leap', 0.8, 0.6); yield 0.34; k.halt(P); P.y = 0; P.airborne = false; play(P, 'slam', 0.3, 1, 3); k.shake(3); k.puff(P.x, 0, true); sfx('land', 0.8); yield 0.09; V.y = 0; V.airborne = false; V.flip = true; play(V, 'crouchland', 0.4, 1, 4); yield c.first ? 0.4 : 0.2; yield* home(c, 0.46);
  } };
  // Back to back. He looks the way you came from, and his blade goes out under his arm.
  HIT.F.back = { f: function* (c) {
    var x = P.x; guardUp(c); k.cut(V, 'spincut', c.l); V.trail = 0.3; go(V, x - 19, c.l, k.eIO); sfx('whoosh_f', 0.9, 0.7); yield c.l; V.flip = true; k.pose(V, 'dw_back', 1); wound(c, 0.5); st.top = 'p'; play(P, 'bentback', 0.2, 0, 1); eye(1.45, x - 8, 7);
    yield c.first ? 0.7 : 0.4; o.wind = 0.8; sfx('gust', 0.8, 0.5); play(V, 'dw_back', 0.12, 1, 0); sfx('draw', 1.2, 0.5); k.blood(x + 4, -22, 5, 0); play(P, 'gutted', 0.2); yield 0.16; play(P, 'du_down', 0.3, 0, 1); yield 0.26; yield* past(c, 0.68);
  } };
  clip('dw_back', [120, 900], { contact: 1, fast: 0.05 }, [{ h: [0, 16.4], n: [0.6, 27.8], b: -0.1, f: [5, 0], g: [-4, 0], a: [8, 16], s: 200, o: [2, 15], r: -4 }, { h: [0, 15.6], n: [1.4, 26.6], b: -0.4, f: [6, 0], g: [-6, 0], a: [2, 16], s: 176, o: [5, 16], of: 1, r: -8 }]);
  // He had waited for it: he walks past your guard as one walks past a gatepost, stands behind you, and lays his hand on your shoulder.
  KNEW.F = { f: function* (c) {
    var x = P.x; guardUp(c); play(V, 'walk'); V.haste = 1.6; st.top = 'p'; go(V, x - 27, c.l, k.eIO); yield c.l; V.haste = 1; V.flip = false; play(V, 'dw_hand', 0.5, 0, 1); st.top = 'r'; c.land(); k.hold(0.1); sfx('silence', 1, 1); eye(1.6, x - 6, 4); buzz([20]);
    yield 0.44; P.hurt = 0.08; P.white = 30; sfx('hunt_heart', 0.8, 0.8); yield 0.3; play(P, 'du_down', 0.5, 0, 1); play(V, 'dw_hand', 0.4, 1, 2); yield 0.5; yield* past(c, 0.72);
  } };
  clip('dw_hand', [220, 700, 500], { fast: 0.12 }, [{ h: [0, 17], n: [0, 28.4], f: [2.4, 0], g: [-2, 0], a: [-5, 14.6], s: 214, o: [6, 20], of: 1, fg: 1, r: -6 }, { h: [0, 16.8], n: [1, 28], f: [3, 0], g: [-2, 0], a: [-5, 14.6], s: 214, o: [15, 22], of: 1, fg: 1, r: -14 }, { h: [0, 16.4], n: [2, 27.4], b: -0.3, f: [3, 0], g: [-2, 0], a: [-5, 14.6], s: 214, o: [15, 16], of: 1, fg: 1, r: -24 }]);

  DF.hit = function* (S0, sc0, res) {
    o = S0.o; var kind = res.real; if (res.habit && !res.as) { yield* scene(S0, sc0, res, { knew: KNEW[kind] }, 'knew' + kind, here); return; } if (res.as === 'knew') { yield* scene(S0, sc0, res, { knew: KNEW[kind] }, 'knew' + kind, here); return; }
    yield* scene(S0, sc0, res, HIT[kind], kind, function (e) { return here(e) && (res.k ? !e.null : kind !== 'G' || !!e.null || e === HIT.G.crown || e === HIT.G.bell); });
  };

  // ================================================================== turned aside, late or blind: short, and nobody is proud of it
  // graze: it has been at your sleeve
  function sleeve(c) { c.land(); if (!c.res.graze) return; P.hurt = 0.12; P.white = 25; k.blood(P.x + 2, -30, 5, PI + 0.35); sfx('hit', 1.3, 0.5); }
  function tight(c) { c.l = M.min(c.l, 0.11); eye(1.4, P.x + 24, 14); k.cut(V, OWN[c.res.real], c.l); go(V, P.x + 43, c.l, k.eIn); }
  function* apart(c, x) { go(P, x, 0.18, k.eOut); play(V, 'land', 0.2); yield 0.16; watch(); go(V, x + 62, 0.16, k.eIO); yield 0.13; }
  // it stands a hand's breadth before your face, and runs off along your blade
  ASIDE.edge = { f: function* (c) { tight(c); k.cut(P, 'parry', c.l * 0.6); yield c.l; st.top = 'p'; sleeve(c); k.hold(0.05); k.shake(1.6); sfx('parry', 1.1, 0.8); for (var i = 0; i < 3; i++) { k.spark(P.x + 20 - i * 7, -34 - i * 5, 4, PI + 0.6, 0.6, 170, B5, BONE[4]); yield 0.035; } P.skid = 0.16; yield* apart(c, P.x - 9); } };
  // you give it half a step, and it goes by before your hood
  ASIDE.lean = { f: function* (c) { tight(c); k.cut(P, 'sway', 0); play(P, 'sway', c.l + 0.12, 0, 1); go(P, P.x - 8, c.l, k.eOut); yield c.l; st.top = 'p'; sleeve(c); edge(P.x + 22, -46, P.x + 7, -8, 2, 0.16); sfx('whoosh_f', 1.4, 0.7); k.hold(0.03); k.puff(P.x + 14, -20, false); yield 0.14; play(P, 'land', 0.2); yield* apart(c, P.x + 1); } };
  // you turn on your heel, and it goes into the ground beside you
  ASIDE.heel = { f: function* (c) { tight(c); play(P, 'spin', c.l + 0.16); go(P, P.x - 5, c.l + 0.1, k.eOut); yield c.l; st.top = 'p'; sleeve(c); k.hold(0.04); k.shake(2); k.kick(0, 3); sfx('stone', 1.1, 0.6); sfx('parry', 1.4, 0.4); k.puff(V.x - 24, -26, true); k.spark(V.x - 24, -2, 5, -PI / 2, 1.2, 130, B5, BONE[4]); yield 0.13; play(P, 'land', 0.2); yield* apart(c, P.x - 5); } };
  DF.aside = function* (S0, sc0, res) { yield* scene(S0, sc0, res, ASIDE, 'aside', function () { return true; }); };

  // ================================================================== your own stroke was a guess
  function guess(c, at) { k.cut(P, OWN[c.res.k] || 'strike', c.l); go(P, V.x - at, c.l, k.eIn); }
  // Only his wrist turns. Hips, feet and eyes stay where they were.
  PARRY.wrist = { f: function* (c) { if (V.clip !== 'rk_watch') play(V, 'rk_watch'); guess(c, 41); yield c.l * 0.5; V.watch.sword = { S: 0, G: 1, F: 0 }; yield c.l * 0.5; c.land(); st.top = 'r'; k.hold(0.05); k.spark(V.x - 20, -36, 6, -PI / 2 - 0.6, 1.2, 190, B5, BONE[4]); sfx('parry', 1.3, 0.8); eye(1.6, V.x - 16, 5); play(P, 'deflect', 0.36, 0, 2); go(P, P.x - 16, 0.3, k.eOut); P.skid = 0.24; yield 0.16; calm(); yield 0.28; P.flip = false; play(P, 'land', 0.24); go(P, V.x - 62, 0.2, k.eIO); yield 0.2; } };
  // It ends a finger before his mask. He looks at it, and moves it out of his way.
  PARRY.finger = { f: function* (c) { var x = V.x; guess(c, 38); play(V, 'du_rest', c.l, 0, 0); go(V, x + 5, c.l, k.eOut); yield c.l; c.land(); st.top = 'p'; k.pose(P, 'thrust', 2); k.hold(0.08); sfx('whoosh_f', 1.5, 0.5); sfx('silence', 1, 0.7); eye(1.65, V.x - 16, 6); yield 0.26; st.top = 'r'; go(V, P.x + 36, 0.14, k.eIO); play(V, 'pushaside', 0.34, 0, 2); play(P, 'pushed', 0.34, 0, 2); yield 0.15; sfx('step', 1.3, 0.5); yield 0.22; watch(); go(V, x, 0.2, k.eIO); play(P, 'land', 0.24); go(P, x - 62, 0.24, k.eIO); yield 0.24; } };
  // You come, and his point is there already. You stop by yourself. He takes it down.
  PARRY.point = { f: function* (c) { var x = V.x; k.cut(V, 'dh_point', c.l * 0.8); guess(c, 46); yield c.l; c.land(); k.halt(P); st.top = 'r'; play(P, 'dh_point', 0.12, 0, 1); k.hold(0.09); sfx('string', 1.4, 0.6); sfx('silence', 1, 0.8); eye(1.6, V.x - 20, 6); P.hurt = 0.05; yield 0.42; watch(); sfx('draw', 0.8, 0.3); play(P, 'skid', 0.24, 0, 1); go(P, x - 62, 0.26, k.eIO); yield 0.26; } };
  DF.parried = function* (S0, sc0, res) { yield* scene(S0, sc0, res, PARRY, 'parry', function () { return true; }); };

  // ================================================================== two blows of one kind: his weighs more
  function meet(c, a, b, at) { k.cut(V, a, c.l); k.cut(P, b, c.l); var m = (P.x + V.x) / 2; go(P, m - at / 2, c.l, k.eIn); go(V, m + at / 2, c.l, k.eIn); return m; }
  function steel(c, m, v) { st.top = 'r'; c.land(); k.halt(P); k.halt(V); P.hurt = 0.1; k.hold(0.06 + 0.04 * v); k.shake(2.5 + 2 * v); k.spark(m, -36, 8 + 6 * v | 0, -PI / 2, 2.6, 210, B5, BONE[4]); sfx('clash', 0.9 - 0.1 * v, 0.9); buzz([20]); }
  // blade on blade, and his bends you to your knee
  CLASH.S = { is: 'S', f: function* (c) { var m = meet(c, 'strike', 'strike', 42); yield c.l; play(P, 'lock', 0.2); play(V, 'lock', 0.2); steel(c, m, 0.6); eye(1.6, m, 6); yield 0.2; play(V, 'press', 0.2, 0, 1); go(V, V.x - 4, 0.2); play(P, 'du_down', 0.24, 0, 1); sfx('stone', 0.8, 0.6); k.shake(2); k.puff(P.x, -30, true); k.puff(P.x + 4, 30, false); yield 0.3; sfx('shove', 0.8, 0.8); play(V, 'land', 0.2); yield* slide(P.x - 20, 0.24); yield* home(c, 0.3, 'land'); } };
  // two posts. The ground under one of them gives
  CLASH.G = { is: 'G', f: function* (c) { var m = meet(c, 'guard', 'guard', 40); yield c.l; steel(c, m, 0.3); play(V, 'dw_door', 1, 0, 0); eye(1.45, m, 6); yield 0.26; sfx('stone', 0.6, 0.9); play(P, 'guard', 0.3, 1, 1); P.skid = 0.4; go(P, P.x - 30, 0.42, k.eOut); go(V, V.x - 8, 0.3, k.eIO); dust(P.x + 6, -50, 4, 9); o.cuts.push(P.x - 34, P.x + 4); if (o.cuts.length > 10) o.cuts.splice(0, 2); for (var i = 0; i < 3; i++) { k.spark(P.x + 8, -1, 3, -0.6, 0.8, 130, B5, BONE[4]); yield 0.1; } yield 0.14; yield* home(c, 0.3, 'land'); } };
  // both turn, and he is round first
  CLASH.F = { is: 'F', f: function* (c) { var m = meet(c, 'feint', 'feint', 46); yield c.l; steel(c, m, 0.3); eye(1.4, m, 6); yield 0.06; play(P, 'spin', 0.34); play(V, 'spin', 0.24); sfx('whoosh_f', 1.1, 0.7); yield 0.24; k.cut(V, 'slash2', 0.05); yield 0.05; k.pose(P, 'deflect', 0); k.spark(m - 4, -26, 7, PI, 1.4, 190, B5, BONE[4]); sfx('clash', 1.2, 0.8); k.shake(2.6); k.kick(-4, 0); yield 0.03; play(V, 'land', 0.3); yield* slide(P.x - 26, 0.32); yield* home(c, 0.3, 'land'); } };
  // One sound, and the picture has a seam where they met. Your half of the world goes away with you.
  CLASH.seam = { great: true, f: function* (c) {
    var m = meet(c, OWN[c.res.real], OWN[c.res.k], 42), r = { s: 0, to: 0 }; yield c.l; play(P, 'lock', 0.2); play(V, 'lock', 0.2); steel(c, m, 1); eye(1, S.mid);
    q.steps.push(function (dt) { r.s += (r.to - r.s) * M.min(1, dt * (r.to ? 13 : 9)); }); q.back.push(function (g, ox, fy) { var u = M.round(r.s), X = M.round(m - ox), w, y, z = beat(), e, a; if (u < 1) return; w = world(g); lay(g, w, 0, 0, X, fy + 150, -u); for (y = 0; y < fy + 90; y++) { e = u * M.min(1.2, 0.35 + M.abs(y - fy + 30) / 150); a = X - e * (0.7 + 0.5 * K.big(y, 3, 21)) - (K.fl(y, z) - 0.5) * 2; e = X + 1 + e * 0.35 * K.big(y, 40, 21); dot(g, dark(), a - 2, y, e - a + 4, 1); dot(g, light(), a, y, e - a, 1); } R.Lens7.place(true); });
    yield 0.26; r.to = 20; sfx('thunder', 0.7, 0.8); sfx('screen_cut', 0.6, 0.7); sfx('gust', 0.5, 0.7); k.shake(4); play(V, 'land', 0.4); P.trail = 0.1; yield* slide(P.x - 36, 0.4); yield c.first ? 0.35 : 0.12; r.to = 0; yield* home(c, 0.36, 'land'); sfx('stone', 0.5, 0.6);
  } };
  DF.clash = function* (S0, sc0, res) { var great = tick - (SEEN.clashseam || -9) > 9 || !SEEN.clashseam && M.random() < 0.6; yield* scene(S0, sc0, res, CLASH, 'clash', function (e) { return e.is === res.real || !!e.great && great; }); };

  // ================================================================== your sword leaves your hand
  // It flies high, turns, and stands in the ground at x1. f: { x, y, a, on, stuck }
  function flies(x1, sec, h) {
    var f = { on: true, t: 0, lag: [0, 9] }, x0 = P.x + 12, y0 = -30, n = -(PI * 5 + PI / 2) - (-0.6); q.front.push(function (g, ox, fy) { if (f.on) sword(g, f.x - ox, fy + f.y, f.a, 24, true, f.lag); });
    f.x = x0; f.y = y0; f.a = -0.6; q.steps.push(function (dt) { if (f.stuck || f.held) return; f.t += dt; var u = M.min(1, f.t / sec), e = 4 * u * (1 - u); f.x = x0 + (x1 - x0) * u; f.y = y0 + (-19 - y0) * u - h * e; f.a = -0.6 + (x1 < x0 ? n : -n + PI) * u; f.lag = [(x0 - x1) * 0.12, 9 - 16 * (1 - 2 * u)]; if (u >= 1) { f.stuck = true; f.a = PI / 2 + (x1 < x0 ? 0.1 : -0.1); f.lag = [0, 9]; sfx('clang', 0.6, 0.9); sfx('stone', 0.8, 0.6); k.shake(2); k.puff(x1 - 5, -30, true); k.puff(x1 + 5, 30, true); } }); return f;
  }
  function* struckOut(c, x1, sec, h) {      // he turns it out of your grip with one cut from below
    eye(1.35, S.mid, 12); if (M.abs(P.x - S.mid + 31) > 12 || M.abs(V.x - S.mid - 31) > 12) { play(P, 'land', 0.24); go(P, S.mid - 31, 0.24, k.eIO); play(V, 'walk'); go(V, S.mid + 31, 0.24, k.eIO); yield 0.26; }
    P.flip = false; V.flip = true; k.cut(V, 'uppercut', 0.12); go(V, P.x + 42, 0.12, k.eIn); play(P, 'guard', 0.12, 0, 1); yield 0.12; st.top = 'r'; P.carry = ''; P.hurt = 0.12; k.hold(0.08); k.shake(3); k.kick(0, -5); k.spark(P.x + 16, -34, 8, -PI / 2, 1.2, 230, B5, BONE[4]); sfx('clang', 0.7, 1); sfx('whoosh_s', 1.2, 0.7); buzz([30]); play(P, 'stagger', 0.5, 0, 2); go(P, P.x - 9, 0.3); eye(1, S.mid - 12, 6); return flies(x1, sec, h);
  }
  function walk(a, x, sp) { var t = M.abs(x - a.x) / sp; play(a, 'walk'); a.haste = 1; a.flip = x < a.x; go(a, x, t, k.eLin); return t; }
  // He lowers his blade and turns his back to you. He knows you will not. You go and take it.
  DROP.fetch = { f: function* (c) {
    var x = S.mid - 88, f = yield* struckOut(c, x, 0.95, 215), t; yield 0.3; play(V, 'du_rest', 0.4); sfx('silence', 1, 0.8); yield 0.68; eye(1.15, S.mid - 24, 4); play(V, 'du_turn'); yield 0.24; t = walk(P, x + 11, 82); for (var i = 0; i < 2; i++) { sfx('step', 0.7 + i * 0.06, 0.5); yield t / 2; }
    P.haste = 1; play(P, 'dd_pull', 0.34, 0, 1); yield 0.18; f.on = false; P.carry = undefined; sfx('draw', 1, 0.8); k.puff(x, 0, false); yield 0.2; P.flip = false; t = walk(P, S.mid - 31, 92); go(V, S.mid + 31, t, k.eIO); yield t; P.haste = 1; sfx('step', 0.8, 0.4); watch(); V.flip = true; play(P, 'du_salute', 0.44, 0, 1); eye(1.4, S.mid + 6, 5); sfx('bow', 0.8, 0.5); yield 0.46;
  } };
  // It comes down beside him. He puts his own into the ground, draws yours, and gives it to you hilt first.
  DROP.handed = { f: function* (c) {
    var x = S.mid + 14, f = yield* struckOut(c, x, 0.9, 225), h = { on: false, x: 0 }; q.back.push(function (g, ox, fy) { if (h.on) sword(g, h.x - ox, fy - 33, PI / 2, 34, false, [0, 11]); }); play(V, 'land', 0.2); go(V, S.mid + 38, 0.3, k.eIO); yield 0.34; play(V, 'du_plant', 0.5, 0, 3); yield 0.36; h.on = true; h.x = V.x - 13; V.carry = ''; sfx('stone', 0.6, 0.7); k.shake(1.6); yield 0.24; play(P, 'stand', 0.3); eye(1.3, S.mid + 4, 4);
    st.top = 'r'; play(V, 'dd_pull', 0.4, 0, 1); go(V, x + 17, 0.2, k.eIO); yield 0.22; f.on = false; V.carry = 'pS'; sfx('draw', 1.1, 0.8); yield 0.22; go(V, P.x + 43, 0.3, k.eIO); play(V, 'du_offer', 0.44, 0, 1); yield 0.52; sfx('silence', 1, 0.6); play(P, 'du_take', 0.34, 0, 1); yield 0.32; V.carry = ''; P.carry = undefined; sfx('seal', 1.4, 0.6); k.hold(0.05); play(P, 'du_salute', 0.4, 0, 1); play(V, 'stand', 0.2); yield 0.26;
    st.top = 'p'; go(V, h.x + 13, 0.3, k.eIO); play(V, 'walk'); yield 0.3; play(V, 'du_plant', 0.2, 3, 4); yield 0.14; h.on = false; V.carry = undefined; sfx('draw', 0.7, 0.7); play(V, 'du_salute', 0.3, 0, 1); go(V, S.mid + 31, 0.3, k.eIO); yield 0.42;
  } };
  // You cut him when he had no sword. He does the same, once, and there is no anger in it. Then he waits.
  function* same(c, x) {
    var f = yield* struckOut(c, x, 0.85, 200), t; yield 0.24; play(V, 'stand', 0.3); play(P, 'stand', 0.3); yield 0.68; sfx('silence', 1, 1); eye(1.35, S.mid + 2, 4); play(V, 'du_high', 0.42); sfx('draw', 0.6, 0.6); yield 0.62;
    k.cut(V, 'strike', 0.09); go(V, P.x + 40, 0.09, k.eIn); yield 0.09; st.top = 'r'; P.white = 50; P.hurt = 0.2; k.hold(0.13); k.shake(4); k.kick(-5, 5); k.blood(P.x, -28, 8, PI + 0.4); sfx('cut_big', 0.8); sfx('hit', 0.6); sfx('hunt_heart', 0.7, 0.9); buzz([60]); edge(P.x + 30, -90, P.x - 12, -4, 4, 0.24); eye(1.1, S.mid - 8, 8); return f;
  }
  FREE.same = { f: function* (c) {
    var x = S.mid - 74, f = yield* same(c, x); gash(P.x - 4, 0.3, 30, 0.2, 0.55, 0.5); play(P, 'gutted', 0.3); yield 0.32; play(P, 'slam', 0.4, 1, 4); go(P, x + 16, 0.3, k.eOut); yield 0.5; play(V, 'du_rest', 0.4); go(V, S.mid + 31, 0.5, k.eIO); yield 0.4; play(P, 'rise', 0.4); P.flip = true; yield 0.26; f.on = false; P.carry = undefined; sfx('draw', 0.9, 0.6); yield 0.16; P.flip = false; play(P, 'walk'); go(P, S.mid - 31, 0.36, k.eIO); yield 0.36; watch();
  } };
  // the same cut, and then he looks at what he has done, and pushes your sword over to you with his foot
  FREE.foot = { f: function* (c) {
    var x = S.mid + 6, f = yield* same(c, x), t = 0; play(P, 'du_down', 0.4, 0, 1); go(P, P.x - 16, 0.3, k.eOut); sfx('land', 0.8, 0.6); yield 0.6; watch(); go(V, S.mid + 31, 0.3, k.eIO); yield 0.4; play(V, 'kick', 0.3); yield 0.13; f.held = true; f.stuck = false; sfx('clang', 1.2, 0.6); var x0 = f.x; q.steps.push(function (dt) { t = M.min(1, t + dt / 0.3); if (f.on) { f.x = x0 + (P.x + 13 - x0) * out(t); f.y = -4 - 16 * t * (1 - t); f.a = PI + 0.08; f.lag = [6, 3]; } }); yield 0.36; watch(); yield 0.1; f.on = false; P.carry = undefined; play(P, 'rise', 0.4); sfx('draw', 1, 0.6); go(P, S.mid - 31, 0.4, k.eIO); yield 0.42;
  } };
  DF.dropP = function* (S0, sc0, res) { yield* scene(S0, sc0, { ev: [], as: res.as }, res.free ? FREE : DROP, res.free ? 'free' : 'drop', function () { return true; }); };

  // ================================================================== you are down. He gives you his hand
  function lying(c) { P.flip = false; V.flip = true; if (P.clip !== 'slam') play(P, 'slam', 0.36, 1, 4); }
  function* greet() { play(P, 'land', 0.36); play(V, 'walk'); go(P, S.mid - 31, 0.42, k.eIO); go(V, S.mid + 31, 0.42, k.eIO); eye(1.25, S.mid, 5); yield 0.44; play(V, 'du_salute', 0.6, 0, 1); sfx('bow', 0.7, 0.6); yield 0.2; play(P, 'du_salute', 0.6, 0, 1); sfx('bell', 1.3, 0.3); yield 0.62; }
  function* lift() { play(V, 'offhand', 0.46, 0, 1); yield 0.3; play(P, 'takehand', 0.4, 0, 1); yield 0.42; sfx('shove', 1.3, 0.4); k.hold(0.05); play(V, 'offhand', 0.66, 2, 5); play(P, 'takehand', 0.66, 2, 5); yield 0.68; V.carry = undefined; P.carry = undefined; }
  // He puts his blade away before he comes near you.
  HAND.sheathed = { f: function* (c) { var t; lying(c); eye(1.3, (P.x + V.x) / 2, 5); yield 0.3; play(V, 'sheathe7', 0.7); sfx('sheathe', 0.8, 0.6); yield 0.66; V.carry = ''; st.top = 'r'; t = M.min(0.5, M.abs(V.x - P.x - 36) / 60); play(V, 'walk'); go(V, P.x + 36, t, k.eLin); yield t; eye(1.65, P.x + 18, 4); yield* lift(); play(V, 'draw7', 0.4); V.carry = undefined; yield* greet(); } };
  // He plants his blade beside you, goes down to where you are, and lets you get your breath. The light goes on.
  HAND.seat = { f: function* (c) {
    var t, h = { on: false }, d0 = o.dawn; lying(c); eye(1.3, (P.x + V.x) / 2, 5); q.back.push(function (g, ox, fy) { if (h.on) sword(g, h.x - ox, fy - 33, PI / 2, 34, false, [0, 11]); }); yield 0.2; t = M.min(0.5, M.abs(V.x - P.x - 46) / 60); play(V, 'walk'); go(V, P.x + 46, t, k.eLin); yield t; play(V, 'du_plant', 0.5, 0, 3); yield 0.36; h.on = true; h.x = V.x - 13; V.carry = ''; sfx('stone', 0.6, 0.6); k.shake(1.5); yield 0.16;
    play(V, 'dd_kneel', 0.6, 0, 1); eye(1.6, P.x + 22, 3); o.wind = 0.6; sfx('gust', 0.6, 0.5); yield 0.85; go(V, P.x + 36, 0.3, k.eIO); yield* lift(); h.on = false; V.carry = undefined; sfx('draw', 0.8, 0.5); yield* greet();
  } };
  DF.hand = function* (S0, sc0, res) { yield* scene(S0, sc0, { ev: [], as: res && res.as }, HAND, 'hand', function () { return true; }); };

  // ================================================================== your turn went by. He bows his head, and raises his blade
  DF.passes = function* (S0, sc0) { bind(S0, sc0); sc.note = 'YOUR TURN IS OVER'; sc.noteAt = R.Engine.real; k.halt(P); play(V, 'dw_nod', 0.5, 0, 2); sfx('draw', 0.9, 0.3); yield 0.5; };
  clip('dw_nod', [180, 160, 160], { fast: 0.1 }, [{ h: [0, 16.6], n: [1.6, 27.4], b: -0.5, f: [4, 0], g: [-3.4, 0], a: [8, 16], s: -40, o: [4, 16], r: -30 }, { h: [0, 16.8], n: [0.6, 28.2], f: [4, 0], g: [-3.4, 0], a: [6, 22], s: 60, o: [3, 15.4], r: -10 }, { h: [0, 17], n: [0, 28.4], f: [4, 0], g: [-3.4, 0], a: [5.8, 24.6], s: 88, o: [3, 15], r: 0 }]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
