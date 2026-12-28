// SHOW ME MY RIVAL 2.0 - the Duel read from his body: what YOU do to him, and the sword on the ground. Plan: v2/DUEL_WATCH.md. Put in place on R.DuelFlow: cut, yours, dropR, waited, struck
// One manner in all of them: yours is a small exact movement against his huge one, and then the consequence is enormous. Half a step, a turned wrist, one cut.
//   STRIKE  one line from high to low      GUARD  you stand, and his blow goes to pieces on you      FEINT  low and round, and you are behind him
// A scene is add(book, blow, id, hours, fn*(res)). Books: 'foot' an ordinary cut (0.7 to 1.4 s), 'hips' a deep one (2 to 3.2 s, the landscape answers), 'yours' your own stroke. None twice running; of the others the one seen longest ago.
// Everything a scene touches is put back by scene(), also when it breaks. DF.want = id plays that one (films: "want" in the call).
// The far eye, far(): the same place and the same two, a finger high, with what the scene lays into the landscape. The first 0.26 s after steel met belong to the sign (R.Sign): nothing that fills the page before.
(function (R) {
  'use strict';
  var DF = R.DuelFlow; if (!DF || !R.DuelRoom || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var DR = R.DuelRoom, M = Math, PI = M.PI, E = R.Engine, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, K = R.Grit.kit, h3 = K.h, U = R.Grit.stain.HUES[0], Q = R.Pal.R7, INK = K.INK, BONE = Q.bone, RED = Q.cloth, HOOD = Q.wood, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var S, sc, k, P, V, D, o, res, fx = { back: [], front: [], step: null }, BOOK = {}, SEEN = {}, LAST = {}, tick = 0, held = null, PLACE = null, live = false;

  // ------------------------------------------------------------------ choosing
  function add(book, blow, id, hours, fn) { var b = BOOK[book + blow] || (BOOK[book + blow] = []); b.push({ id: id, hours: hours, fn: fn, deep: book === 'hips', n: 0 }); }
  function pick(book, blow) {
    var b = BOOK[book + blow] || [], n = String(S.o.hour), best = null, bw = 1e9, w, want = res && res.want || DF.want;
    b.forEach(function (q) { if (q.id === want) { best = q; bw = -9; } if (q.hours.indexOf(n) < 0 || q.id === LAST[blow]) return; w = (SEEN[q.id] || 0) + M.random() * 0.9; if (w < bw) { bw = w; best = q; } });
    if (!best && book === 'hips') return pick('foot', blow); if (!best) best = b[0]; LAST[blow] = best.id; SEEN[best.id] = ++tick; return best;
  }
  function* scene(q, S0, sc0, r) {
    var b0, f0, e0, w0, wind; S = S0; sc = sc0; res = r || {}; k = S.kit; P = S.P; V = S.V; D = DF.D; o = S.o; b0 = S.st.behind; f0 = held ? null : S.st.front; e0 = S.st.each; w0 = sc.wide; wind = o.wind; fx.back = []; fx.front = []; fx.step = null; live = true; if (q.n && q.deep) k.ts(1.22); q.n = (q.n || 0) + 1;
    k.halt(P); k.halt(V); P.free = V.free = true; P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.next = V.next = ''; P.flip = V.x < P.x; V.flip = !P.flip; S.st.top = 'p';
    S.st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); for (var i = 0; i < fx.back.length; i++) fx.back[i](g, ox, fy, S.st.clock); }; S.st.front = function (g, ox, fy) { if (held) sword(g, ox, fy); for (var i = 0; i < fx.front.length; i++) fx.front[i](g, ox, fy, S.st.clock); if (f0) f0(g, ox, fy); }; S.st.each = function (dt) { if (e0) e0(dt); if (fx.step) fx.step(dt); };
    try { yield* q.fn(res); if (res.unread && !(sc.F.over && res.won === 'p')) yield* stares(); } finally {
      S.st.wild = null; live = false; S.st.behind = b0 || null; S.st.front = held ? sword : f0 || null; S.st.each = e0 || null; fx.back = []; fx.front = []; fx.step = null; o.part = null; o.shade = true; o.wind = wind; sc.wide = w0; k.ts(1); k.dark(0); k.black(0);
      [P, V].forEach(function (a) { k.halt(a); a.y = 0; a.hidden = a.airborne = a.sink = false; a.land = ''; a.tint = a.trail = 0; a.haste = 1; a.x = M.max(70, M.min(290, a.x)); }); P.carry = undefined; if (!held) V.carry = undefined;
    }
  }

  // the place does not give way to speed lines while one of these runs: here nothing is hurried
  if (R.Art.hit7) R.Art.hit7.lights = (function (f) { return function () { var r = f.apply(this, arguments); if (live) R.Grit.rush.k = 0; return r; }; })(R.Art.hit7.lights);

  // ------------------------------------------------------------------ tools
  function sfx(n, p, v) { k.sfx(n, p, v); }
  function look(z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 9; }
  function jump(z, x) { var c = S.st.cam; look(z, x); c.zt = M.max(1, M.min(2, 1 + (z - 1) * 1.5)); c.foc = x; c.look = 0; }      // a cut
  function tw(a, n, v, s, e) { E.tween(a, n, v, s, e); }
  function at(a, x, flip) { k.halt(a); a.x = a.px = x; if (flip !== undefined) a.flip = flip; }
  function box(g, c, x, y, w, h) { K.fill(g, c, x, y, w, h); }
  function mute(v) { sfx('silence', 1, v || 1); }
  function v3() { return M.floor(S.st.clock * 6) % 3; }
  // steel met steel, or him: the one moment the bars and the sign wait for
  function meet(x, y, v) { res.health(); k.spark(x, y, 6 + 10 * v | 0, -PI / 2, 2.8, 190 + 60 * v, 23, 22); k.hold(0.04 + 0.05 * v); k.shake(1.5 + 2.5 * v); k.punch(0.05 + 0.1 * v); try { if (E.buzz) E.buzz([10 + 12 * v | 0]); } catch (e) { /* no motor */ } }
  function cutHim(v) { V.white = 50; V.hurt = 0.14; k.blood(V.x, -34, 3, P.x < V.x ? -0.4 : PI + 0.4); sfx('cut_big', 1.1 - 0.3 * v, 0.7 + 0.3 * v); }
  // his blow, out of the lean he is in, there in sec; he comes to gap before you
  function his(sec, gap) { k.cut(V, HIS[res.real], sec); k.go(V, P.x + (gap || 46), sec, k.eIn); sfx('swing', 0.6, 0.8); }
  // he goes back on his own feet, upright; his point draws a line in the ground
  function back(x, t) { k.go(V, x, t, k.eOut); V.skid = t * 0.7; k.puff(V.x, 26, true); }
  function bowsHead() { k.play(V, 'dy_nod', 0.9, 2, 4); }
  function thud(x, v) { k.ring(x, 0, 34 + 30 * v, 0.2, 0.34, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 * v); sfx('land', 0.6, 0.6 + 0.4 * v); }
  function hum(v) { o.ring = M.max(o.ring || 0, v); sfx('big_bell', 0.42, v); sfx('bell_far', 0.6, v * 0.7); }
  function groundCut(a, b) { var q = o.cuts; if (q.length > 12) q.splice(0, 2); q.push(a, b); }
  // you are behind him: over his head, or he and you go half a circle round each other, eyes on each other
  function* over(t) { k.play(P, 'flip', t, 1, 5); k.hop(P, V.x - 56, 44, t); P.land = 'land'; sfx('leap', 1.1, 0.8); look(1.3, V.x - 20); yield t + 0.04; P.flip = false; V.flip = true; }
  function* circle(t) { var a = P.x, b = V.x; k.play(P, 'stalk'); P.haste = 2.4; k.play(V, 'walk'); V.haste = 1.6; k.go(P, b - 6, t, k.eIO); k.go(V, a, t, k.eIO); sfx('step', 0.8, 0.5); yield t * 0.5; P.flip = false; V.flip = true; sfx('step', 0.7, 0.5); yield t * 0.5; P.haste = V.haste = 1; }
  // he had expected another blow
  function* stares() { V.flip = P.x < V.x; k.play(V, 'dz_saw', 0.5, 0, 1); look(1.9, V.x - (V.flip ? 14 : -14), 12); sfx('tick', 0.6, 0.8); yield 0.5; }
  // a dry stroke: bristles that run out. a, b 0..1 how much of it is there
  function dry(g, c, x0, y0, x1, y1, w, a, b, seed) {
    var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), flat = M.abs(x1 - x0) > M.abs(y1 - y0), i, j, u, t, q = v3(); if (n < 1) return;
    for (i = M.floor(n * (a || 0)); i <= n * (b === undefined ? 1 : b); i++) { u = i / n; t = w * M.sqrt(M.max(0.03, 1 - u * u * 0.9)); for (j = 0; j < t; j++) if (K.st(i + (seed || 0) * 13, j * 5 + q * 31) > 0.12 + u * 0.55) box(g, c, x0 + (x1 - x0) * u + (flat ? 0 : j - t / 2), y0 + (y1 - y0) * u + (flat ? j - t / 2 : 0), flat ? 2 : 1, flat ? 1 : 2); }
  }
  // a sword by itself: x, y its guard on the picture, a to its point (90 up), L long, cloth: the strip at the hilt; cut: how much of it is above the ground
  function brand(g, x, y, a, L, cloth, cut) {
    var c = M.cos(a * PI / 180), s = -M.sin(a * PI / 180), i, n = L * (cut || 1), t = S.st.clock, q; g.save(); g.translate(M.round(x), M.round(y));
    function seg(col, a0, a1, e, w) { for (var i = a0; i <= a1; i += 0.5) box(g, col, c * i - s * e - w / 2, s * i + c * e - w / 2, w, w); }
    seg(INK, -9, n + 1, 0, 4); for (i = -4; i <= 4; i++) box(g, INK, -s * i - 1.5 + c, c * i - 1.5 + s, 4, 4); seg(BONE[5], 1, n, 0, 2); seg(BONE[2], 4, n * 0.7, 1, 1); for (i = -3; i <= 3; i++) box(g, BONE[4], -s * i - 0.5 + c, c * i - 0.5 + s, 2, 2); seg(HOOD[1], -7, -1, 0, 2); box(g, BONE[5], c * -8 - 1, s * -8 - 1, 2, 2);
    for (var z = 0; z < 2; z++) for (i = 0; i < 12; i++) { q = M.sin(t * 3 - i * 0.5) * (0.4 + 2.4 * M.abs(o.wind)) * i / 11 + i * (0.32 + o.wind * 1.6); if (z) box(g, cloth[i % 5 === 3 ? 3 : 4], c * -3 + q, s * -3 + i, 2, 1); else box(g, INK, c * -3 + q - 1, s * -3 + i - 1, 4, 3); }
    g.restore();
  }
  // a rag that comes down through the air
  function rag(x, y, cloth, sec) { var q = { x: x, y: y }; tw(q, 'y', -1, sec || 1, 'lin'); fx.front.push(function (g, ox, fy) { for (var i = 0; i < 5; i++) box(g, cloth[3 + (i & 1)], q.x - ox + M.sin(q.y * 0.1) * 7 + i * 2 * M.cos(q.y * 0.13), fy + q.y + M.sin(i + q.y * 0.12) * 2, 3, 3); }); }

  // the far eye. q: z how large they are, kx how much of a way counts, x where the middle of them is, mid / over: lists of f(g, fy, w), H: the height; p, r: { x, y } on the picture where a body is, off
  function fig(g, a, x, y, z, col, sy) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.scale(z, sy === undefined ? z : sy); try { R.Art.live7(g, a, 0, 0, S.st.clock, col === undefined ? 0 : 1, col); } finally { g.restore(); } }
  function far(q) {
    var w = { z: 1.3, kx: 1.15, x: 90, mid: [], over: [], p: {}, r: {}, jolt: 0, cx: S.mid }, i, cam = { x: 0, y: 0, z: 1 }, op = { k: 0, souls: 0, held: null, flash: 0, top: 0 }; for (i in q) w[i] = q[i]; PLACE = DR.place(o); sc.wide = 1; o.shade = false;
    function body(g, a, b, fy) { if (a.hidden || b.off) return; var x = b.x === undefined ? w.x + (a.x - S.mid) * w.kx : b.x, y = fy + (b.y === undefined ? a.y * w.z : b.y); b.X = x; b.Y = y; if (o.hour === 1) fig(g, a, x, y + 1, w.z, INK, -w.z * 2.4); if (o.hour === 1 || b.rim) for (var n = 0; n < 4; n++) fig(g, a, x + (n === 0) - (n === 1), y + (n === 2) - (n === 3), w.z, U[6]); fig(g, a, x, y, w.z); if (a === V && a.eyeY) box(g, BONE[5], x + (a.flip ? -1 : 1) * (a.eyeX - 2) * w.z - 1, y - a.eyeY * w.z - 1, 2, 3); }
    S.st.wild = function (g, h, fy) {
      var j = w.jolt ? M.round((h3(M.floor(S.st.clock * 40), 1, 5) - 0.5) * w.jolt * 2) : 0, i; fy += w.dy === undefined ? 4 : w.dy; w.H = h; w.fy = fy; cam.x = w.cx - 90; op.floorY = fy; op.bottom = h; op.vw = 180; op.vx = 0; g.save(); g.imageSmoothingEnabled = false; g.translate(0, j); box(g, INK, 0, -8, 180, h + 16);
      if (PLACE.back) PLACE.back(g, S.st.clock, cam, op); for (i = 0; i < w.mid.length; i++) w.mid[i](g, fy, w); body(g, V, w.r, fy); body(g, P, w.p, fy); for (i = 0; i < w.over.length; i++) w.over[i](g, fy, w); g.restore(); return true;
    }; return w;
  }
  function near() { S.st.wild = null; sc.wide = 0; o.shade = true; }

  // ------------------------------------------------------------------ bodies that only these scenes need (units and letters as in poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = true; G.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // half a step: you are a narrow thing and his blow goes by
  clip('dz_lean', [60, 900], { fast: 0.03 }, null, [
    { h: [-1, 10.6], n: [-3, 19], b: 0.4, f: [4, 0], g: [-5, 0], a: [-5, 9], s: 214, o: [-4, 11], r: 4 }, { h: [-2, 10.6], n: [-5, 18.8], b: 0.7, f: [4.6, 0], g: [-6, 0], a: [-7, 10], s: 206, o: [-5, 11], r: 12 }]);
  // the line has been drawn. Upright, one hand, the point a finger above the ground
  clip('dz_line', [70, 1200], { fast: 0.04 }, null, [
    { h: [1.4, 8.6], n: [5.4, 16.6], b: -0.6, f: [9, 0], g: [-8, 0], a: [14, 8], s: -28, o: [-5, 14], r: -10 }, { h: [0.6, 10], n: [2.4, 18.8], b: -0.1, f: [6, 0], g: [-6, 0], a: [12, 11], s: -36, o: [-4, 10], r: -4 }]);
  // two fingers of steel: the flat laid against his blade, and led
  clip('dz_lead', [70, 160, 900], { contact: 0, fast: 0.04 }, null, [
    { h: [-0.4, 10.4], n: [-0.6, 19.4], b: 0.2, f: [5, 0], g: [-5, 0], a: [6, 20], s: 52, o: [12, 25], oe: 1, r: 8 }, { h: [-0.8, 10], n: [-0.4, 18.6], f: [5, 0], g: [-6, 0], a: [9, 15], s: 10, o: [-4, 10], r: -2 }, { h: [-1, 9.8], n: [0.8, 18], b: -0.2, f: [5, 0], g: [-6, 0], a: [9, 8], s: -26, o: [-5, 10], r: -14 }]);
  // it goes in under everything he has, on one knee
  clip('dz_low', [60, 70, 900], { contact: 1, fast: 0.03 }, null, [
    { h: [-2, 7], n: [3, 14], b: -0.8, f: [8, 0], g: [-8, 0], a: [-7, 8], s: 196, o: [6, 7], r: -10 }, { h: [2, 5], n: [8, 11.6], b: -0.6, f: [11, 0], g: [-11, 0], a: [16, 6], s: 4, o: [-6, 12], r: 4 }, { h: [1, 5.4], n: [5, 13], b: -0.2, f: [9, 0], g: [-9, 0], a: [13, 11], s: 38, o: [-6, 9], r: 6 }]);
  // turned away from him, the blade forgotten behind you. You wait for something
  clip('dz_away', [90, 1100, 1100], { loop: true, loopFrom: 1, fast: 0.08 }, null, [
    { h: [1, 9], n: [4, 17.4], b: -0.4, f: [7, 0], g: [-7, 0], a: [10, 9], s: -30, o: [-3, 10], r: -10 }, { h: [0, 11], n: [0.4, 20], b: 0.1, f: [3.4, 0], g: [-3, 0], a: [6, 9.6], s: -62, o: [-1.6, 10], r: -6 }, { h: [0, 11], n: [0.4, 19.7], b: 0.1, f: [3.4, 0], g: [-3, 0], a: [6, 9.4], s: -62, o: [-1.6, 10], r: -8 }]);
  clip('dz_empty', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, [      // his hands are empty. He stands as he always stood
    { h: [-0.6, 16.4], n: [-0.6, 27.8], b: 0.3, f: [4, 0], g: [-4, 0], a: [7, 19], s: 0, l: 0, o: [6, 17], r: -16 }, { h: [0, 17], n: [0, 28.4], f: [2.4, 0], g: [-2, 0], a: [4.6, 14.6], s: -80, l: 0, o: [-3.4, 14.6], fg: 1, r: -4 }, { h: [0, 17], n: [0, 28.6], f: [2.4, 0], g: [-2, 0], a: [4.6, 14.4], s: -80, l: 0, o: [-3.4, 14.4], fg: 1, r: -2 }], [
    { h: [0, 10.8], n: [0.4, 19.6], f: [3.6, 0], g: [-3.4, 0], a: [6, 14], l: 0, s: 0, o: [4, 13], r: -10 }, { h: [0, 11], n: [0.4, 19.8], f: [3.6, 0], g: [-3.4, 0], a: [5, 10], s: -80, l: 0, o: [-3, 10], r: 6 }, { h: [0, 11], n: [0.4, 19.6], f: [3.6, 0], g: [-3.4, 0], a: [5, 9.8], s: -80, l: 0, o: [-3, 9.8], r: 4 }]);
  // he had not expected this from you: upright, the head drawn back, the mask on you and a little aslant
  clip('dz_saw', [90, 900], { fast: 0.05 }, [{ h: [-0.6, 16.6], n: [-1, 28], b: 0.4, f: [4, 0], g: [-4, 0], a: [4, 15], s: 214, o: [3, 16], r: 4 }, { h: [-1, 16.8], n: [-2, 28.6], b: 0.5, f: [4, 0], g: [-4.6, 0], a: [1, 14.6], s: 212, o: [3, 15], r: 17 }]);
  // he looks at his own arm
  clip('dz_arm', [200, 900], { fast: 0.1 }, [{ h: [0, 16.8], n: [0.2, 28], f: [3, 0], g: [-3, 0], a: [-3, 15], s: 212, o: [8, 18], of: 1, r: -10 }, { h: [0, 16.8], n: [0.6, 27.8], b: -0.3, f: [3, 0], g: [-3, 0], a: [-3, 15], s: 212, o: [11, 24], of: 1, oe: -1, r: -24 }]);
  // his own blow has come back into his hands
  clip('dz_shook', [80, 80, 300, 500], { fast: 0.04 }, [{ h: [-2, 15.6], n: [-5, 26.6], b: 1, f: [6, 0], g: [-7, 0], a: [2, 30], s: 118, o: [0, 27], r: 10 }, { h: [-3, 15], n: [-6, 25.6], b: 1, f: [7, 0], g: [-8, 0], a: [-4, 27], s: 150, o: [6, 24], r: 12 }, { h: [-1, 15], n: [1, 26], b: -0.5, f: [5, 0], g: [-7, 0], a: [5, 14], s: -46, o: [6, 17], of: 1, r: -20 }, { h: [0, 16.4], n: [0.4, 27.8], f: [4, 0], g: [-4, 0], a: [6, 14.6], s: -60, o: [3, 15], r: -8 }]);
  // his point is in the ground and he is bent over it
  clip('dz_pinned', [90, 900], { fast: 0.05 }, [{ h: [0, 14.6], n: [6, 23.4], b: -0.6, f: [8, 0], g: [-7, 0], a: [13, 13], s: -34, l: 15, o: [11.4, 14], of: 1, r: -14 }, { h: [-1, 14], n: [8, 21.4], b: -0.8, f: [8, 0], g: [-8, 0], a: [13.4, 9.6], s: -28, l: 14, o: [11.6, 10.6], of: 1, r: -22 }]);
  // the flat of your blade on somebody's shoulder, at arm's length
  clip('dz_tap', [90, 900], { fast: 0.05 }, null, [{ h: [0.6, 10.4], n: [2, 19.2], f: [6, 0], g: [-5, 0], a: [12, 19], s: 62, o: [-4, 11], r: 4 }, { h: [1.4, 10.4], n: [3.4, 19], b: -0.1, f: [7, 0], g: [-6, 0], a: [15, 21.4], s: 38, o: [-5, 11], r: 8 }]);
  // the deepest bow he has
  clip('dz_bow', [360, 420, 1300], { fast: 0.16 }, [{ h: [0, 16.8], n: [1.4, 28], f: [2.4, 0], g: [-2, 0], a: [6, 18], s: 200, o: [5, 18], r: -10 }, { h: [-2.6, 15.4], n: [7, 24.4], b: -0.7, f: [3, 0], g: [-3, 0], a: [6, 14], s: 196, o: [7, 13], of: 1, r: -34 }, { h: [-4, 14.6], n: [10.6, 19.4], b: -1, f: [3, 0], g: [-3.6, 0], a: [5, 11], s: 188, o: [7, 10], of: 1, r: -58 }]);
  // hilt first: the blade lies along your forearm, and the grip is for him
  clip('dz_give', [260, 900], { fast: 0.12 }, null, [{ h: [0, 10.6], n: [1, 19.2], f: [5, 0], g: [-4, 0], a: [8, 14], l: 0, s: 180, o: [6, 12], of: 1, r: -4 }, { h: [1, 10.2], n: [3.4, 18.4], b: -0.3, f: [7, 0], g: [-5, 0], a: [13, 15], l: 0, s: 180, o: [8, 14], of: 1, r: 4 }]);
  clip('dz_reach', [260, 900], { fast: 0.14 }, [{ h: [0, 16.6], n: [1, 27.4], f: [5, 0], g: [-3, 0], a: [10, 19], l: 0, s: 170, o: [8, 18], fg: 1, r: -10 }, { h: [0, 16], n: [4, 26], b: -0.4, f: [7, 0], g: [-4, 0], a: [17, 20], l: 0, s: 170, o: [15, 19], fg: 1, r: -22 }]);
  // you pull it out of the ground, two hands, it is heavy for you
  clip('dz_pull', [200, 200, 300], { fast: 0.08 }, null, [{ h: [-1, 8.4], n: [5, 16], b: -0.8, f: [6, 0], g: [-8, 0], a: [12, 19], l: 0, s: 90, o: [11.4, 16], of: 1, r: 6 }, { h: [-2, 9.4], n: [0, 18.4], b: 0.4, f: [6, 0], g: [-8, 0], a: [9, 24], l: 0, s: 90, o: [8.6, 21], of: 1, r: 14 }, { h: [0, 10.4], n: [0.4, 19], f: [5, 0], g: [-6, 0], a: [9, 18], l: 0, s: 60, o: [8, 15], of: 1, r: 4 }]);

  // ================================================================== HE STRIKES, YOU READ HIM. Your STRIKE cuts through his FEINT

  // Half a step, and his whole thrust goes past your cheek. One line from high to low. The end of his scarf comes down after it
  add('foot', 'S', 'cheek', '0123', function* () {
    var x = P.x; k.play(P, 'dz_lean', 0.07, 0, 1); his(0.12, 44); yield 0.1; k.cut(P, 'strike', 0.07); k.go(P, x + 8, 0.07); yield 0.07;
    k.line(V.x - 26, -84, V.x - 8, -2, 7, 0.26); meet(V.x - 14, -40, 0.7); cutHim(0.5); k.play(P, 'dz_line', 0.06, 0, 1); V.haste = 0; look(1.55, (P.x + V.x) / 2 + 4); yield 0.14; V.haste = 1; k.play(V, 'twisted', 0.2); back(V.x + 14, 0.3); rag(V.x + 2, -46, RED, 0.8); yield 0.36; k.play(V, 'dz_arm', 0.4); yield 0.42;
  });
  // His thrust lies in the air like a step. You take it: one foot on his steel, one on his shoulder, and down in front of him in one line
  add('foot', 'S', 'steps', '0123', function* () {
    k.play(P, 'leap', 0.08); k.hop(P, P.x + 14, 8, 0.13, -22); his(0.13, 52); yield 0.13; k.halt(P); P.y = -22; meet(P.x, -22, 0.4); sfx('clank', 1.2, 0.7); k.play(P, 'crouchland', 0.12, 1, 2); V.haste = 0; look(1.2, V.x - 14); yield 0.12;
    k.play(P, 'leap', 0.08); k.hop(P, V.x - 4, 8, 0.14, -66); yield 0.14; k.halt(P); P.y = -66; sfx('step', 1.3, 0.8); k.puff(P.x, 0, false, -64); V.haste = 1; k.play(V, 'dz_bow', 0.12, 0, 1); k.pose(P, 'du_high', 2); yield 0.14;
    k.play(P, 'aerial', 0.12, 1, 2); k.hop(P, V.x - 36, 14, 0.2); P.land = ''; yield 0.15; k.cut(P, 'strike', 0.05); yield 0.05; P.y = 0; k.line(V.x - 24, -104, V.x - 12, -2, 8, 0.24); cutHim(0.7); thud(P.x + 12, 0.3); k.play(P, 'dz_line', 0.06, 0, 1); k.play(V, 'hit', 0.1, 1, 1); yield 0.06; k.play(V, 'stagger', 0.3, 0, 2); back(V.x + 24, 0.34); yield 0.36;
  });
  // You put your foot on his blade. He has to wait, bent over it, while you raise yours without any hurry
  add('foot', 'S', 'foot', '0123', function* () {
    var x; k.play(P, 'dd_tread', 0.14, 0, 1); his(0.14, 48); yield 0.14; meet(P.x + 14, -3, 0.5); sfx('stone', 0.9, 0.7); k.puff(P.x + 14, 20, true); x = V.x; k.play(V, 'dz_pinned', 0.1, 0, 1); look(1.6, (P.x + V.x) / 2 + 6); yield 0.08; fx.step = function () { V.x = V.px = x + M.sin(S.st.clock * 40) * 0.8; };
    k.play(P, 'du_high', 0.34, 0, 2); yield 0.42; mute(0.6); yield 0.1; fx.step = null; k.cut(P, 'strike', 0.06); yield 0.06; k.line(V.x - 26, -92, V.x - 8, -2, 8, 0.24); cutHim(0.7); sfx('whoosh_s', 0.8, 0.8); k.play(P, 'dz_line', 0.05, 0, 1); V.haste = 1; k.play(V, 'hit', 0.12, 1, 1); back(x + 22, 0.32); yield 0.12; k.play(V, 'dy_nod', 0.5, 2, 3); yield 0.3;
  });

  // One line from high to low, and it does not stop at him: the night, the great sword's shadow and the plain come apart along it, and for a breath the light of the next day stands in the gap
  add('hips', 'S', 'gap', '0123', function* () {
    var x = P.x, w, u = { a: 0, k: 0 }; k.play(P, 'dz_lean', 0.06, 0, 1); his(0.13, 44); yield 0.08; k.cut(P, 'strike', 0.08); k.go(P, x + 7, 0.08); yield 0.08;
    k.line(V.x - 30, -110, V.x - 8, -2, 9, 0.26); meet(V.x - 14, -40, 1); cutHim(1); k.play(P, 'dz_line', 0.06, 0, 1); V.haste = 0; look(1.6, (P.x + V.x) / 2 + 4); yield 0.3; mute(1); yield 0.26;
    V.haste = 1; at(V, P.x + 50); w = far({ x: 90 }); k.play(V, 'dz_saw', 0.4, 0, 1); w.r.x = 122; w.p.x = 56; yield 0.2;
    w.mid.push(function (g, fy) { var y, b, l, c, dk = o.hour === 2, n = v3(), H = w.H, e, i; for (y = 0; y < H * u.a; y++) { c = 122 + (y - fy + 46) * 0.2; l = y / H; e = (K.st(y * 2, n * 37) - 0.5) * 5 * u.k; b = u.k * (y > fy ? 23 - (y - fy) * 0.1 : 21 * M.pow(M.sin(PI * (0.12 + 0.6 * M.min(1, y / fy))), 0.6)) + 0.8; box(g, INK, c - b - 3 + e, y, b * 2 + 6, 1); box(g, dk ? U[1] : BONE[5], c - b + e, y, b * 2, 1); for (i = 0; i < 2; i++) if (K.st(y * 3 + i * 70, n * 31) > 0.66) box(g, dk ? U[0] : U[4], c - b + b * 2 * h3(y >> 1, n, 3 + i), y, b * 0.5, 1); } });
    sfx('screen_cut', 0.8); tw(u, 'a', 1, 0.09, 'lin'); yield 0.1; w.jolt = 4; sfx('thunder', 0.6); sfx('door_burst', 0.4, 0.8); tw(u, 'k', 1, 0.5, 'out'); hum(0.7); yield 0.3; w.jolt = 1; k.play(V, 'dy_up', 0.4, 0, 1); V.flip = false; yield 0.7; w.jolt = 0; tw(u, 'k', 0, 0.26, 'in'); yield 0.26;
    near(); jump(1.4, V.x - 14); V.flip = true; groundCut(V.x - 60, V.x + 60); k.play(V, 'du_down', 0.3); k.play(P, 'dz_line', 0.05, 1, 1); thud(V.x, 0.5); yield 0.5; k.play(V, 'stand', 0.2); back(V.x + 14, 0.2); yield 0.1;
  });
  // Nobody moves. Only your shadow, three times as large as you, raises its blade, and his falls
  add('hips', 'S', 'shadow', '13', function* () {
    var x = P.x, w, A, B, n, b = { a: 0 }, H; k.play(P, 'dz_lean', 0.06, 0, 1); his(0.13, 44); yield 0.08; k.cut(P, 'strike', 0.08); k.go(P, x + 7, 0.08); yield 0.08; k.line(V.x - 30, -100, V.x - 8, -2, 8, 0.24); meet(V.x - 14, -40, 1); cutHim(0.8); k.play(P, 'dz_line', 0.06, 0, 1); V.haste = 0; look(1.6, (P.x + V.x) / 2 + 4); yield 0.42; mute(1);
    A = k.actor(P.who, 0, false); B = k.actor(V.who, 0, true); k.play(A, 'du_high', 0.5, 0, 2); k.play(B, 'tell_F', 0.4, 0, 3); fx.step = function (dt) { k.step(A, dt); k.step(B, dt); }; V.haste = 1; k.play(P, 'dz_away', 0.1, 1, 1); k.play(V, 'stand', 0.1); sc.wide = 1;
    S.st.wild = function (g, h, fy) {
      var y, t = M.round(h * 0.3), n = v3(), i, z; H = h; box(g, U[1], 0, 0, 180, h); for (y = 0; y < t; y++) box(g, y > t - 26 ? U[6] : U[2 + (K.st(3, y * 5 + n) > 0.5 ? 1 : 0)], 0, y, 180, 1); for (i = 0; i < 120; i++) box(g, U[y > 0 ? 3 : 4], h3(i, n, 4) * 180, h3(i, n, 5) * (t - 26), 8 + 20 * h3(i, 2, 6), 1);
      for (y = t; y < h; y++) for (i = 0; i < 180; i += 6) box(g, U[K.st(i * 2 + n * 40, y * 4) > 0.3 ? 5 : 4], i, y, 6, 1); for (i = 1; i < 9; i++) { y = t + i * i * 5; box(g, U[2], 0, y, 180, i > 4 ? 2 : 1); for (z = -5; z < 7; z++) dry(g, U[2], 90 + (z + (i & 1) * 0.5) * (10 + 4 * i), y, 90 + (z + (i & 1) * 0.5) * (14 + 5 * i), y + 10 * i, 1, 0, 1, i); }
      fig(g, A, 46 - 10 * b.a, t + 1, 2.2, INK, -4.2); if (!b.off) fig(g, B, 128 + 4 * b.a, t + 1, 2, INK, -3.6 * (1 - 0.9 * b.a)); if (b.l) dry(g, BONE[5], 116, t + 250, 92, t + 4, 10, 0, 1, 3); box(g, INK, 0, t - 1, 180, 1); fig(g, P, 58, t, 0.9); fig(g, V, 116, t, 0.9); return true;
    };
    yield 0.62; k.cut(A, 'strike', 0.1); sfx('whoosh_s', 0.4); yield 0.1; b.l = 1; sfx('cut_big', 0.5); sfx('screen_cut', 0.6); k.shake(5); yield 0.1; b.l = 0; k.play(B, 'undone', 0.4, 0, 1); tw(b, 'a', 1, 0.7, 'in'); sfx('gust', 0.4, 0.8); yield 0.5; k.play(V, 'dy_nod', 0.7, 0, 1); sfx('tick', 0.6); yield 0.4;
    near(); jump(1.45, V.x - 14); k.play(V, 'du_down', 0.34); thud(V.x, 0.5); yield 0.45; k.play(V, 'stand', 0.2); yield 0.12;
  });
  // His blade throws you up, as high as the guard of the great sword; up there you are a star. Then the star falls in one line, and the plain lies down round it
  add('hips', 'S', 'star', '02', function* () {
    var x = P.x, w, u = { y: 0, l: 0, r: 0 }, X; k.play(P, 'leap', 0.08); k.hop(P, x + 12, 8, 0.14, -20); his(0.14, 52); yield 0.14; k.halt(P); P.y = -20; meet(P.x, -20, 0.6); k.play(P, 'crouchland', 0.1, 1, 2); V.haste = 0; look(1.4, V.x - 20); yield 0.1; k.play(P, 'leap', 0.06); k.lift(P, -190, 0.2, k.eIn); P.trail = 0.3; k.line(P.x, -20, P.x, -150, 4, 0.24); sfx('leap', 0.6); yield 0.2; P.hidden = true; V.haste = 1; k.play(V, 'dy_up', 0.3, 0, 1); look(1.2, V.x - 10); yield 0.24;
    mute(1); w = far({ x: 90, r: { x: 124 } }); X = 88; P.hidden = false; k.pose(P, 'du_high', 2); w.p.x = X; w.p.off = 1; w.p.y = 0; u.y = -(S.floor || 230) * 0.78;
    w.mid.push(function (g, fy) {      // the plain lies down outward: a rim, and behind it everything combed away from you
      if (!(u.r > 0)) return; var i, a, r = u.r * 104, q, c, d, n = v3(), dk = o.hour === 2; for (i = 0; i < 190; i++) { a = i / 190 * PI * 2 + h3(i, 1, 7) * 0.03; c = M.sin(a); d = M.cos(a); q = r * (0.34 + 0.5 * h3(i, 2, 7)); dry(g, i % 4 ? U[dk ? 2 : 3] : BONE[5], X + d * q, fy + 5 + c * q * 0.26, X + d * (q + 14 * u.r + 8), fy + 5 + c * (q + 14 * u.r + 8) * 0.26, 2, 0, 1, i); }
      for (i = 0; i < 260; i++) { a = i / 260 * PI * 2; c = M.sin(a); q = r * (0.97 + 0.05 * h3(i >> 2, 1, 2)); box(g, INK, X + M.cos(a) * q - 2, fy + 4 + c * q * 0.26, 6, 5); } for (i = 0; i < 260; i++) { a = i / 260 * PI * 2; c = M.sin(a); q = r * (0.97 + 0.05 * h3(i >> 2, 1, 2)); box(g, dk ? U[0] : BONE[5], X + M.cos(a) * q - 1, fy + 5 + c * q * 0.26, 4, c > 0 ? 3 : 2); } });
    w.over.push(function (g, fy) { var y = fy + u.y, i, s = 3 + 2 * M.sin(S.st.clock * 20); if (!u.l) { for (i = 1; i < 4; i++) box(g, INK, X - i * 2, y - 4 + i, i * 4, 9 - i * 2); box(g, BONE[5], X - s - 3, y, s * 2 + 6, 1); box(g, BONE[5], X, y - s - 5, 1, s * 2 + 10); box(g, BONE[5], X - 1, y - 1, 3, 3); } else { box(g, INK, X - 5, 0, 10, y); box(g, BONE[5], X - 3, 0, 6, y); dry(g, U[4], X, 0, X, y, 4, 0, 1, 5); } });
    sfx('eye_open', 1.6, 0.5); yield 0.72; u.l = 1; sfx('whoosh_s', 0.4); sfx('swing', 0.5); tw(u, 'y', -4, 0.13, 'in'); yield 0.13; w.jolt = 6; w.p.off = 0; w.p.x = X - 3; k.play(P, 'dz_line', 0.05, 0, 1); k.play(V, 'undone', 0.4, 0, 0); tw(w.r, 'x', 146, 0.4, 'out'); sfx('door_burst', 0.4); sfx('thunder', 0.7); hum(1); tw(u, 'r', 1, 0.6, 'out'); yield 0.12; u.l = 2; w.over.length = 0; w.jolt = 3; k.play(V, 'du_down', 0.2); yield 0.2; w.jolt = 1; yield 0.7;
    near(); at(P, x + 10); P.y = 0; at(V, P.x + 62); jump(1.4, V.x - 24); k.play(V, 'du_down', 0.05, 1, 1); k.play(P, 'dz_line', 0.05, 1, 1); yield 0.4; k.play(V, 'stand', 0.2); yield 0.12;
  });

  // ================================================================== Your GUARD, his STRIKE

  // One hand, no step. What his stroke weighed goes into the ground behind you
  add('foot', 'G', 'one', '0123', function* () {
    var n; k.play(P, 'dy_one', 0.08, 0, 1); his(0.14, 44); yield 0.14; k.pose(P, 'dy_one', 1); V.haste = 0; meet(P.x + 16, -44, 0.9); sfx('clang', 0.5, 0.9); for (n = 0; n < 4; n++) { k.puff(P.x - 8 - n * 13, -40 - n * 20, true); S.st.fx.burst('shard', P.x - 14 - n * 14, -2, 4, { dir: PI + 0.6, spread: 1.4, speed: 1.6, colors: [5, 6, 7, 8] }); } groundCut(P.x - 70, P.x - 10); look(1.55, (P.x + V.x) / 2 - 6);
    yield 0.34; V.haste = 1; k.play(V, 'dz_shook', 0.62); back(V.x + 20, 0.34); sfx('bell', 0.7, 0.5); yield 0.3; k.play(P, 'du_salute', 0.3, 2, 3); yield 0.3;
  });
  // Two fingers of steel lead his whole stroke past you and into the ground, and there it stays. He pulls once
  add('foot', 'G', 'lead', '0123', function* () {
    var x = P.x, y; k.play(P, 'dz_lead', 0.1, 0, 0); his(0.13, 40); yield 0.13; meet(P.x + 13, -46, 0.5); k.play(P, 'dz_lead', 0.16, 1, 2); k.go(P, x - 10, 0.12); k.play(V, 'dz_pinned', 0.12, 0, 1); k.line(x + 18, -50, x + 22, -2, 3, 0.18); yield 0.12; thud(x + 20, 0.6); sfx('stone', 0.7); look(1.6, (P.x + V.x) / 2 + 6); yield 0.3;
    y = V.x; k.go(V, y + 4, 0.07); sfx('step', 0.6, 0.7); yield 0.16; k.go(V, y, 0.06); yield 0.1; k.cut(P, 'pommel', 0.08); k.go(P, V.x - 36, 0.08); yield 0.08; k.ring(V.x - 8, -30, 28, 1, 0.2, 23, 3); cutHim(0.2); sfx('shove', 0.8); V.haste = 1; k.play(V, 'hit', 0.1, 1, 1); back(V.x + 26, 0.34); yield 0.14; k.play(V, 'dy_nod', 0.4, 2, 3); yield 0.26;
  });
  // His blade runs down yours to the hilt; you turn your wrist; his points at the sky and yours at his throat. You take it back
  add('foot', 'G', 'wrist', '0123', function* () {
    k.play(P, 'guard', 0.08, 0, 1); his(0.12, 44); yield 0.12; meet(P.x + 16, -42, 0.6); k.play(P, 'lock'); k.play(V, 'lock'); look(1.75, (P.x + V.x) / 2); for (var n = 0; n < 4; n++) { k.spark(P.x + 20 - n * 2, -44 + n * 6, 3, -PI / 2, 1.5, 120, 23, 22); sfx('clash_s', 1.2 + n * 0.12, 0.3); yield 0.05; }
    sfx('guard_break', 1.2, 0.7); k.play(V, 'tell_S', 0.12, 1, 2); k.play(P, 'bladeat', 0.1, 0, 1); k.go(P, V.x - 34, 0.1); yield 0.1; mute(0.8); sfx('tick', 1.4); yield 0.42; k.play(P, 'du_salute', 0.24, 2, 3); k.go(P, P.x - 8, 0.24); bowsHead(); back(V.x + 14, 0.24); yield 0.26;
  });

  // He opens the plain and the sky with it from edge to edge. Behind your small blade a wedge of the world is left whole
  add('hips', 'G', 'lee', '0123', function* () {
    var w, u = { k: 0 }, x = P.x, X; k.play(P, 'dy_one', 0.08, 0, 1); his(0.15, 46); yield 0.15; k.pose(P, 'dy_one', 1); V.haste = 0; meet(P.x + 16, -44, 1); sfx('clang', 0.4); look(1.7, (P.x + V.x) / 2 - 4); yield 0.34; V.haste = 1;
    w = far({ jolt: 3 }); X = 76; w.p.x = X; w.r.x = 130; w.p.rim = 1; k.pose(P, 'dy_one', 1); V.haste = 0;
    w.mid.push(function (g, fy) {      // two arms of one stroke, parted at your blade: hundreds of bristles that all begin there
      var i, a, r0, r1, t, c, s, d, n = v3(), dk = o.hour === 2, y0 = fy - 54, lo; for (i = 0; i < 150; i++) { lo = i % 5 > 2; a = PI + (lo ? -0.62 - 0.5 * h3(i, 1, 9) : 0.26 + 0.66 * h3(i, 1, 9)); c = M.cos(a); s = M.sin(a); r0 = 12 + 30 * h3(i, n, 2); r1 = (110 + 130 * h3(i, 2, 9)) * u.k; if (r1 < r0) continue; d = i % 7 === 0 ? INK : dk ? U[i % 3] : i % 4 === 1 ? U[4] : BONE[5];
        for (t = r0; t < r1; t += 1) { if (K.st(i * 11 + (t >> 1), n * 29) < 0.1 + 0.4 * t / 260) continue; box(g, d, X + 18 + c * t, y0 + s * t, 1.4 + t * 0.011, 1.4 + t * 0.011); } }
    });
    sfx('thunder', 0.7); sfx('stone', 0.5); tw(u, 'k', 1, 0.32, 'out'); yield 0.34; w.jolt = 1; sfx('gust', 0.5); yield 0.3; w.jolt = 0; mute(0.8); yield 0.72;
    near(); jump(1.6, (P.x + V.x) / 2); groundCut(x - 90, x - 12); yield 0.22; sfx('tick', 1.3); V.haste = 1; k.play(V, 'dz_saw', 0.3, 0, 1); back(V.x + 12, 0.3); k.play(P, 'du_salute', 0.3, 2, 3); yield 0.46;
  });
  // Your blade rings, and everything that is steel rings with it, to the horizon. You lay two fingers on yours, and the world is silent
  add('hips', 'G', 'hush', '0123', function* () {
    var w, u = { r: 0, on: 1 }, n, X, Y; k.play(P, 'dy_one', 0.08, 0, 1); his(0.15, 46); yield 0.15; k.pose(P, 'dy_one', 1); V.haste = 0; meet(P.x + 16, -44, 1); hum(1.2); o.hold = true; look(1.6, (P.x + V.x) / 2); yield 0.34;
    w = far({ x: 90 }); V.haste = 1; k.play(V, 'dz_shook', 0.5, 0, 1); X = 90 + (P.x + 12 - S.mid) * 1.15; k.pose(P, 'dy_one', 1);
    w.mid.push(function (g, fy) { if (!u.on) return; var j, i, r, a, n, v = M.floor(S.st.clock * 12), c = o.hour === 2 ? U[1] : BONE[5]; Y = fy - 52; for (j = 0; j < 7; j++) { r = 16 + ((u.r * 60 + j * 32) % 224); n = 60 + r * 2 | 0; for (i = 0; i < n; i++) { if (h3(i, v, j) < 0.16 + r / 330) continue; a = i / n * PI * 2; box(g, c, X + M.cos(a) * r - 1, Y + M.sin(a) * r * 0.86, r < 90 ? 3 : 4, r < 70 ? 3 : 2); } } });
    fx.step = function (dt) { u.r += dt * 2.4; if (u.on) w.jolt = 1.5; }; for (n = 0; n < 6; n++) { sfx('bell', 0.5 + n * 0.09, 0.7 - n * 0.06); sfx('bell_far', 0.8 + n * 0.12, 0.4); yield 0.14; }
    k.play(P, 'dz_lead', 0.12, 0, 0); yield 0.12; u.on = 0; fx.step = null; w.jolt = 0; o.hold = false; o.ring = 0; o.wind = 0; sfx('candle_out', 0.6); mute(1); yield 0.62;      // as if somebody had shut a door on it
    near(); jump(1.6, (P.x + V.x) / 2 + 4); yield 0.3; sfx('tick', 0.8); k.play(P, 'du_salute', 0.3, 2, 3); bowsHead(); back(V.x + 10, 0.3); yield 0.4;
  });

  // ================================================================== Your FEINT, his GUARD

  // You stand back to back. Nothing has happened. Then his sleeve falls open
  add('foot', 'F', 'sleeve', '0123', function* () {
    k.play(P, 'slide', 0.16, 0, 2); his(0.12, 50); k.go(P, V.x + 22, 0.16, k.eLin); P.trail = 0.2; sfx('dash', 1.3, 0.7); yield 0.13; meet(V.x - 6, -16, 0.5); sfx('whoosh_f', 1.2, 0.8); yield 0.05; P.trail = 0; k.halt(P); k.play(P, 'dz_away', 0.12, 0, 1); k.go(P, V.x + 20, 0.1); S.st.top = 'r'; look(1.75, V.x + 9); mute(0.7); yield 0.4;
    sfx('tick', 1.2); V.white = 40; k.line(V.x - 14, -50, V.x - 2, -28, 2, 0.2); rag(V.x - 12, -34, RED, 0.9); k.play(V, 'dz_arm', 0.26); yield 0.36; yield* over(0.4);
  });
  // You are round him and touch his shoulder with the flat. He turns. You are not there. You touch the other one
  add('foot', 'F', 'tap', '0123', function* () {
    k.play(P, 'slide', 0.16, 0, 2); his(0.12, 50); k.go(P, V.x + 34, 0.17, k.eLin); P.trail = 0.2; sfx('dash', 1.3, 0.7); yield 0.13; meet(V.x, -14, 0.5); yield 0.05; P.trail = 0; P.flip = true; k.play(P, 'dz_tap', 0.12, 0, 1); k.go(P, V.x + 32, 0.08); look(1.7, V.x + 2); yield 0.2; sfx('bell', 1.7, 0.6); k.spark(V.x + 6, -52, 3, -PI / 2, 2, 60, 23, 22); yield 0.12;
    V.flip = false; k.play(V, 'guard', 0.14, 0, 1); k.play(P, 'slide', 0.18, 0, 2); k.go(P, V.x - 34, 0.18, k.eIO); S.st.top = 'p'; sfx('whoosh_f', 1.4, 0.6); yield 0.19; P.flip = false; k.play(P, 'dz_tap', 0.1, 0, 1); yield 0.16; sfx('bell', 2, 0.7); k.spark(V.x - 6, -52, 3, -PI / 2, 2, 60, 23, 22); V.white = 30; yield 0.14; V.flip = true; k.play(V, 'dz_saw', 0.16, 0, 1); yield 0.26; k.play(P, 'du_salute', 0.2, 2, 3); k.go(P, V.x - 52, 0.2); yield 0.14;
  });
  // In under all he holds, and out behind him; his knee gives. You wait behind him until it does not
  add('foot', 'F', 'knee', '0123', function* () {
    k.cut(P, 'dz_low', 0.12); his(0.12, 50); k.go(P, V.x + 28, 0.17, k.eLin); P.trail = 0.2; yield 0.12; meet(V.x - 4, -10, 0.6); k.slash(V.x, -8, 34, 0.1, 1, 7, 0.4); cutHim(0.4); yield 0.06; P.trail = 0; k.play(P, 'dz_low', 0.2, 1, 2); k.play(V, 'du_down', 0.16, 0, 1); S.st.top = 'r'; look(1.6, V.x + 10); yield 0.14; thud(V.x + 4, 0.3); yield 0.2; k.play(P, 'dz_away', 0.2, 1, 1); yield 0.18; k.play(V, 'stand', 0.2); yield* circle(0.44);
  });

  // The field shows where you went: from far off the blades lie down along your way, one ring round him. When it is closed you stand up behind him
  add('hips', 'F', 'ring', '013', function* () {
    var w, u = { a: 0 }, X, st, i, n; k.play(P, 'slide', 0.16, 0, 2); his(0.12, 50); k.go(P, V.x + 30, 0.17, k.eLin); P.trail = 0.2; sfx('dash', 1.2); yield 0.13; meet(V.x - 4, -14, 0.8); cutHim(0.4); yield 0.05; P.trail = 0; k.play(P, 'dz_low', 0.1, 1, 2); S.st.top = 'r'; look(1.4, V.x + 8); yield 0.28;
    X = 90; w = far({ z: 1.15, r: { x: X } }); w.p.off = 1; k.play(V, 'guard', 0.2, 0, 1); st = []; for (i = 0; i < 110; i++) st.push({ a: h3(i, 1, 41) * PI * 2, r: 0.55 + h3(i, 2, 41) * 0.7, h: 9 + h3(i, 3, 41) * 14, l: (h3(i, 4, 41) - 0.5) * 4 }); st.sort(function (p, q) { return M.sin(p.a) * p.r - M.sin(q.a) * q.r; });
    function swords(lo) { return function (g, fy) { var i, q, t, y, x, z, on; for (i = 0; i < st.length; i++) { q = st[i]; y = M.sin(q.a) * q.r * 26; if ((y < 2) !== lo) continue; x = X + M.cos(q.a) * q.r * 82; z = 0.75 + (y + 26) / 60; t = M.max(0, M.min(1, (u.a * 1.04 - ((q.a + PI) % (PI * 2)) / (PI * 2)) * 9)); on = fy + 6 + y; if (t <= 0) { box(g, INK, x - 1.5, on - q.h * z, 4, q.h * z); box(g, U[o.hour ? 1 : 3], x, on - q.h * z, 1, q.h * z); box(g, U[o.hour ? 1 : 3], x - 2.5 * z, on - q.h * z * 0.78, 6 * z, 1); } else dry(g, U[i % 3 ? 3 : 1], x, on - q.h * z * (1 - t), x + M.cos(q.a) * q.h * z * 1.3 * t, on + M.sin(q.a) * 4 * t, 1 + z, 0, 1, i); } }; }
    function line(lo) { return function (g, fy) { for (var z = 0, i, a, e = 420 * u.a, x, y, b; z < 2; z++) for (i = 0; i < e; i++) { a = PI + i / 420 * PI * 2; if ((M.sin(a) < 0) !== lo) continue; x = X + M.cos(a) * 72; y = fy + 6 + M.sin(a) * 23; b = 1.5 + 2.2 * (M.sin(a) + 1) * 0.5 + (i > e - 60 && u.a < 1 ? 2 : 0); if (z) box(g, o.hour === 2 ? U[0] : BONE[5], x - 1.5, y - b / 2, 3, b); else box(g, INK, x - 3, y - b / 2 - 1.5, 6, b + 3); } }; }
    w.mid.push(swords(true), line(true)); w.over.push(line(false), swords(false));
    yield 0.3; tw(u, 'a', 1, 0.74, 'io'); for (n = 0; n < 9; n++) { sfx('whoosh_f', 0.9 + n * 0.06, 0.4); sfx('clash_s', 1.4 + n * 0.08, 0.22); if (n === 3) { V.flip = false; k.play(V, 'guard', 0.14, 0, 1); } yield 0.082; } w.p.off = 0; w.p.x = X + 33; P.flip = false; k.play(P, 'dz_away', 0.4, 0, 1); V.flip = true; sfx('bell', 1.3, 0.7); hum(0.5); mute(0.7); yield 0.8;
    near(); at(P, V.x + 22, false); jump(1.6, V.x + 8); k.play(P, 'dz_away', 0.05, 1, 1); k.play(V, 'dz_arm', 0.3); rag(V.x - 10, -36, RED, 0.7); yield 0.34; yield* over(0.4);
  });
  // A white page. He guards himself against the whole of it, and one stroke of the brush goes in under him and up behind his back. The end of the brush is you
  add('hips', 'F', 'brush', '2', function* () {
    var u = { a: 0, d: 0 }, n; k.play(P, 'slide', 0.16, 0, 2); his(0.12, 50); k.go(P, V.x + 30, 0.17, k.eLin); P.trail = 0.2; sfx('dash', 1.2); yield 0.13; meet(V.x - 4, -14, 0.8); cutHim(0.4); yield 0.05; P.trail = 0; S.st.top = 'r'; k.play(P, 'dz_low', 0.1, 1, 2); look(1.4, V.x + 8); yield 0.28; mute(1); sc.wide = 1; V.flip = true; k.play(V, 'guard', 0.2, 0, 1); P.flip = false; k.play(P, 'dz_away', 0.05, 1, 1);
    S.st.wild = function (g, h, fy) {
      var i, x, y, a, w, j, n = 620, v = v3(), cx = 88, cy = M.round(h * 0.5), l, q; box(g, U[6], 0, 0, 180, h); for (i = 0; i < 70; i++) box(g, U[5], h3(i, v, 4) * 190 - 10, h3(i, v, 5) * h, 12 + 26 * h3(i, 2, 6), 1);
      for (i = 0; i < n * u.a; i++) { l = i / n; a = PI * (1.02 - 1.46 * l); q = 68 * (1 + 1.3 * M.pow(M.max(0, 1 - l / 0.42), 2)); w = 4 + 19 * M.pow(M.sin(PI * M.min(1, 0.12 + l * 0.92)), 0.8); for (j = -w / 2; j < w / 2; j++) if (K.st((i >> 1) + 60, (j * 7 | 0) + 90) > l * l * 0.62 + (M.abs(j) > w * 0.36 ? 0.2 : -0.05)) { x = cx + M.cos(a) * (q + j); y = cy + 4 + M.sin(a) * (q + j) * 1.06; box(g, INK, x, y, 2, 2); } if (h3(i, 1, 6) > 0.972) box(g, INK, cx + M.cos(a) * q + (h3(i, 2, 6) - 0.3) * 60, cy + M.sin(a) * q + (h3(i, 3, 6) - 0.3) * 50, 2 + h3(i, 4, 6) * 3, 2); }
      fig(g, V, cx - 6, cy + 44, 1.35);
      if (u.d) fig(g, P, cx + 34, cy + 44, 1.35); if (u.s) { box(g, RED[2], 146, h - 56, 15, 15); box(g, RED[4], 147, h - 55, 13, 13); box(g, U[6], 150, h - 52, 7, 1); box(g, U[6], 153, h - 52, 1, 8); box(g, U[6], 150, h - 47, 7, 1); } return true;      // and it is signed
    };
    yield 0.4; sfx('whoosh_f', 0.5); sfx('gust', 1.3, 0.5); tw(u, 'a', 1, 0.5, 'io'); yield 0.5; u.d = 1; k.play(V, 'dz_arm', 0.5); yield 0.3; u.s = 1; sfx('seal', 0.9, 0.6); k.shake(2); yield 0.7;
    near(); at(P, V.x + 22, false); jump(1.5, V.x + 8); S.st.top = 'r'; k.play(P, 'dz_away', 0.05, 1, 1); yield 0.2; yield* over(0.4);
  });
  // You put your blade away. The world takes three breaths to notice the cut: his sleeve, then the ground, then the sky
  add('hips', 'F', 'late', '0123', function* () {
    var w, u = { a: 0, k: 0 }; k.play(P, 'slide', 0.16, 0, 2); his(0.12, 50); k.go(P, V.x + 26, 0.17, k.eLin); P.trail = 0.2; sfx('dash', 1.3); yield 0.13; meet(V.x - 4, -16, 0.6); yield 0.05; P.trail = 0; k.halt(P); S.st.top = 'r'; k.play(P, 'dz_away', 0.1, 0, 1); k.go(P, V.x + 22, 0.1); look(1.75, V.x + 9); yield 0.4;
    k.play(P, 'sheathe7', 0.42, 0, 3); sfx('draw', 0.7, 0.4); yield 0.42; sfx('sheathe', 1); mute(0.8); yield 0.16; sfx('tick', 1.2); V.white = 40; k.line(V.x - 14, -50, V.x - 2, -28, 2, 0.2); k.play(V, 'dz_arm', 0.26); yield 0.2;
    w = far(); w.cx = V.x + 10; w.r.x = 74; w.p.x = 108; w.mid.push(function (g, fy) { var i, e, a, b, x, v = v3(), dk = o.hour === 2; for (i = 0; i < 180; i++) { x = i; e = u.a * 100 - M.abs(i - 92); if (e < 0) continue; a = fy - 118 - (i - 92) * 0.34; b = u.k * (23 - 13 * M.abs(i - 92) / 92 + (K.st(i, v * 7) - 0.5) * 5) + 0.6; box(g, INK, x, a - b - 2, 1, b * 2 + 4); box(g, dk ? U[1] : BONE[5], x, a - b, 1, b * 2); if (K.st(i * 2, v * 9) > 0.66) box(g, U[dk ? 0 : 4], x, a - b + 2 * b * h3(i, v, 2), 1, b * 0.7); b = 1 + u.k * (6 - 4 * M.abs(i - 92) / 92); a = fy + 14 + (i - 92) * 0.05; box(g, INK, x, a - b, 1, b * 2 + 1); box(g, dk ? U[1] : BONE[5], x, a, 1, b); } });
    yield 0.24; sfx('stone', 0.6); sfx('screen_cut', 0.7); tw(u, 'a', 1, 0.16, 'lin'); yield 0.16; w.jolt = 4; tw(u, 'k', 1, 0.5, 'out'); sfx('thunder', 0.5); sfx('gust', 0.4); V.flip = false; k.play(V, 'dy_up', 0.4, 0, 1); yield 0.3; w.jolt = 0; yield 0.5; tw(u, 'k', 0, 0.2, 'in'); yield 0.2;
    near(); V.flip = true; at(P, V.x + 22, false); jump(1.5, V.x + 8); k.play(V, 'stand', 0.1); k.play(P, 'dz_away', 0.05, 1, 1); yield 0.1; yield* over(0.38);
  });

  // ================================================================== YOU BEGIN. He stands leaning one way and waits; the crossing is the show
  // the last step and the blow itself: sec until it lands, to: the gap you end at
  function* arrive(clip, sec, gap, x, y, v) { k.cut(P, clip, sec); k.go(P, V.x - gap, sec, k.eIn); yield sec; meet(x === undefined ? V.x - 14 : x, y || -36, v || 0.7); cutHim(v || 0.7); }

  // STRIKE. You throw your blade away, up into the sky, and walk to him with empty hands. When you are there, so is it
  add('yours', 'S', 'catch', '0123', function* () {
    var b = { x: 0, y: -30, a: 90, on: 1 }, n; fx.front.push(function (g, ox, fy) { if (b.on) brand(g, b.x - ox, fy + b.y, b.a, 24, HOOD); }); k.play(P, 'overback', 0.16, 0, 1); look(1.35, S.mid + 4); yield 0.1; b.x = P.x + 8; b.y = -34; P.carry = ''; tw(b, 'y', -230, 0.3, 'out'); tw(b, 'a', 90 + 720, 0.3, 'lin'); sfx('whoosh_f', 1.3, 0.8); k.play(P, 'stand', 0.1); yield 0.18;
    k.play(P, 'walk'); k.go(P, V.x - 34, 0.72, k.eLin); for (n = 0; n < 3; n++) { sfx('step', 0.9, 0.45); if (n === 1) { b.x = V.x - 28; b.a = -90; k.play(V, 'dy_up', 0.24, 0, 1); } yield 0.19; } tw(b, 'y', -52, 0.18, 'in'); sfx('whoosh_s', 1.3, 0.5); yield 0.1; k.pose(P, 'du_high', 1); P.carry = ''; yield 0.09;
    b.on = 0; P.carry = undefined; sfx('draw', 1.4, 0.8); k.cut(P, 'strike', 0.07); yield 0.07; k.line(V.x - 26, -92, V.x - 8, -2, 8, 0.24); meet(V.x - 14, -38, 0.8); cutHim(0.8); k.play(P, 'dz_line', 0.05, 0, 1); k.play(V, 'hit', 0.1, 1, 1); back(V.x + 22, 0.34); yield 0.44; bowsHead(); yield 0.1;
  });
  // Three steps, and between them you stand quite still. His lean goes a little further each time. The third step is the cut
  add('yours', 'S', 'three', '0123', function* () {
    var x = P.x - 16, n, gap = V.x - 40 - x; k.go(P, x, 0.22, k.eIO); k.play(P, 'iaidraw', 0.2, 0, 1); mute(0.6); look(1.42, S.mid + 1); yield 0.32; for (n = 1; n < 3; n++) { k.hole(P, HOOD[3], 0.2); k.go(P, x + gap * n * 0.36, 0.05, k.eOut); sfx('step', 0.7 + n * 0.2, 0.9); k.puff(P.x, -30, false); yield 0.24; }
    k.hole(P, HOOD[3], 0.2); k.go(P, V.x - 36, 0.07, k.eLin); k.cut(P, 'strike', 0.08); sfx('dash', 1.3); yield 0.08; k.line(V.x - 28, -100, V.x - 8, -2, 8, 0.26); meet(V.x - 14, -40, 0.9); cutHim(0.9); k.play(P, 'dz_line', 0.05, 0, 1); V.haste = 0; yield 0.14; V.haste = 1; k.play(V, 'twisted', 0.2); back(V.x + 20, 0.34); yield 0.36; bowsHead(); yield 0.1;
  });
  // You run, and where he waits for you with his point you are not: over him, turning once, and the line comes down while you are upside down above him
  add('yours', 'S', 'over', '0123', function* () {
    var x = P.x; k.play(P, 'crouchland', 0.2, 1, 2); look(1.3, S.mid + 8); yield 0.2; k.play(P, 'sprint'); k.go(P, x + 22, 0.12, k.eLin); sfx('step', 1.2, 0.7); yield 0.11; k.play(P, 'leap', 0.08); sfx('leap', 1); k.play(V, 'feint', 0.3, 0, 3); k.hop(P, V.x + 34, 78, 0.46); yield 0.12; k.play(P, 'flip', 0.32, 1, 4); yield 0.1; k.cut(P, 'spincut', 0.06); yield 0.06;
    k.line(V.x - 10, -112, V.x + 2, -8, 7, 0.24); meet(V.x, -66, 0.8); cutHim(0.7); yield 0.16; P.flip = false; k.play(P, 'crouchland', 0.24, 0, 2); S.st.top = 'r'; yield 0.08; thud(P.x, 0.3); k.play(V, 'hit', 0.14, 1, 1); look(1.55, V.x + 14); yield 0.26; k.play(P, 'dz_away', 0.14, 0, 1); k.play(V, 'stand', 0.2); yield 0.14; yield* circle(0.38);
  });

  // GUARD. You go to him with your blade upright and do not hurry. His stroke comes, and parts on it, and you are still walking
  add('yours', 'G', 'walk', '0123', function* () {
    var n; k.play(P, 'du_salute', 0.24, 0, 1); look(1.5, S.mid + 6); yield 0.26; k.go(P, V.x - 48, 0.42, k.eLin); for (n = 0; n < 2; n++) { sfx('step', 0.8, 0.7); yield 0.16; } k.cut(V, 'strike', 0.1); sfx('swing', 0.6); yield 0.1; meet(P.x + 10, -40, 0.9); sfx('clang', 0.6); V.haste = 0;
    k.line(P.x + 10, -40, P.x - 60, -74, 5, 0.24); k.line(P.x + 10, -36, P.x - 60, -6, 5, 0.24); k.go(P, V.x - 34, 0.34, k.eLin); yield 0.34; k.cut(P, 'pommel', 0.06); yield 0.06; cutHim(0.4); k.ring(V.x - 8, -32, 26, 1, 0.2, 23, 3); sfx('shove', 0.8); V.haste = 1; k.play(V, 'hit', 0.1, 1, 1); look(1.42, V.x - 8); back(V.x + 16, 0.34); yield 0.14; bowsHead(); yield 0.3;
  });
  // He has his blade up already. You are under his hands before it falls, and hold them where they are. His stroke never leaves home
  add('yours', 'G', 'hold', '0123', function* () {
    k.play(P, 'iaidraw', 0.2, 0, 1); look(1.5, S.mid + 6); yield 0.24; k.play(P, 'dash', 0.14); k.go(P, V.x - 32, 0.14, k.eIn); P.trail = 0.2; sfx('dash', 1.1); k.play(V, 'tell_S', 0.12, 1, 3); yield 0.13; P.trail = 0; k.play(P, 'graspwrist', 0.08, 0, 1); k.pose(P, 'dy_one', 1); yield 0.03; meet(V.x - 8, -62, 0.8); sfx('clang', 0.7); V.haste = 0; look(1.8, V.x - 14); yield 0.3;
    var x = V.x; fx.step = function () { V.x = V.px = x + M.sin(S.st.clock * 60) * 1; }; yield 0.32; fx.step = null; V.haste = 1; k.play(P, 'pushaside', 0.1, 0, 1); yield 0.1; k.pose(P, 'pushaside', 2); cutHim(0.3); sfx('shove', 0.7); k.ring(V.x - 6, -34, 30, 1, 0.22, 23, 3); k.play(V, 'dz_shook', 0.5); back(V.x + 28, 0.36); yield 0.4;
  });
  // You kneel down before him. He strikes, his blade comes to lie on yours, and you stand up: and all of him goes over you and down
  add('yours', 'G', 'rise', '0123', function* () {
    k.play(P, 'dash', 0.22); k.go(P, V.x - 40, 0.22, k.eIO); look(1.4, V.x - 24); sfx('step', 1, 0.7); yield 0.2; k.play(P, 'dz_low', 0.1, 0, 0); yield 0.12; k.cut(V, 'strike', 0.12); sfx('swing', 0.6); k.play(P, 'dy_still', 0.08, 0, 0); yield 0.07; k.play(P, 'deflect', 0.1, 0, 0); yield 0.05; meet(P.x + 14, -30, 0.9); sfx('clang', 0.5); V.haste = 0; yield 0.34;
    V.haste = 1; k.pose(P, 'dy_one', 0); k.play(P, 'dy_one', 0.14, 0, 1); k.play(V, 'flung'); V.haste = 0.8; k.hop(V, P.x - 46, 62, 0.46); sfx('whoosh_f', 0.5); look(1.25, P.x); yield 0.46; V.haste = 1; V.y = 0; k.play(V, 'crouchland', 0.4, 1, 3); thud(V.x, 0.9); cutHim(0.2); yield 0.34; P.flip = true; k.play(P, 'stand', 0.1); yield* turnabout();
  });
  // he landed on your side: he rises, and you go round each other
  function* turnabout() { var a = P.x, b = V.x; V.flip = false; k.play(V, 'stand', 0.2); yield 0.12; k.play(V, 'walk'); V.haste = 1.8; k.play(P, 'stalk'); P.haste = 2.6; k.go(V, a + 12, 0.42, k.eIO); k.go(P, b, 0.42, k.eIO); yield 0.22; P.flip = false; V.flip = true; yield 0.22; P.haste = V.haste = 1; }

  // FEINT. Down on one hip, through under his blade, and round
  add('yours', 'F', 'under', '0123', function* () {
    var x = P.x; k.play(P, 'crouchland', 0.16, 1, 2); look(1.4, S.mid + 10); yield 0.2; k.play(P, 'sprint'); k.go(P, x + 20, 0.14, k.eLin); sfx('step', 1.2, 0.7); k.play(V, 'guard', 0.2, 0, 1); yield 0.13; k.play(P, 'slide', 0.3, 0, 2); k.go(P, V.x + 30, 0.28, k.eLin); P.trail = 0.3; sfx('dash', 1.2); k.burst('dust', P.x, -1, 6, PI + 0.4, 1, 1.4); yield 0.18; meet(V.x, -8, 0.7); k.slash(V.x, -8, 36, 0.1, 1, 7, 0.4); cutHim(0.6); yield 0.1;
    P.trail = 0; k.play(P, 'dz_low', 0.16, 1, 2); S.st.top = 'r'; k.play(V, 'twisted', 0.2); yield 0.26; k.play(P, 'dz_away', 0.16, 0, 1); k.play(V, 'dz_arm', 0.2); yield 0.24; yield* over(0.4);
  });
  // You run at him, and one of you stays there and is parried. The other is behind him
  add('yours', 'F', 'two', '0123', function* () {
    var x = P.x; k.play(P, 'tell_S', 0.24, 0, 3); look(1.5, S.mid + 8); yield 0.24; k.play(P, 'dash', 0.12); k.go(P, V.x - 40, 0.12, k.eIn); sfx('dash', 1); yield 0.11; k.pose(P, 'strike', 2); yield 0.05; k.hole(P, HOOD[4], 0.6); k.spark(V.x - 18, -36, 5, PI, 1.6, 140, 23, 21); sfx('parry', 1.3, 0.6); k.cut(V, 'guard', 0.02); P.hidden = true; yield 0.24;      // he holds your blow, and it weighs nothing
    at(P, V.x + 46, true); P.hidden = false; k.cut(P, 'dz_low', 0.08); k.go(P, V.x + 30, 0.08); yield 0.08; meet(V.x + 6, -12, 0.7); k.slash(V.x + 4, -10, 34, PI - 0.1, -1, 7, 0.4); cutHim(0.6); S.st.top = 'p'; look(1.6, V.x + 8); yield 0.22; V.flip = false; k.play(V, 'dz_saw', 0.2, 0, 1); yield 0.3; yield* circle(0.4);
  });
  // You pick up the end of his scarf with your point and carry it once round him. He turns with it, because it is a good scarf
  add('yours', 'F', 'scarf', '0123', function* () {
    var on = 0, cx, u = { w: 0 }; k.play(P, 'dash', 0.24); k.go(P, V.x - 40, 0.24, k.eIO); look(1.45, V.x - 8); sfx('step', 1.1, 0.6); yield 0.22; k.play(P, 'dz_tap', 0.08, 0, 1); yield 0.08; on = 1; cx = V.x; sfx('whoosh_f', 1.4, 0.7);
    fx.front.push(function (g, ox, fy) {      // from his neck to your point; and as much of it as is wound round him already
      if (!on) return; var i, z, u1, a = P.flip ? -1 : 1, x0 = V.x, y0 = -46, x1 = P.x + a * 28, y1 = P.y - 36, x, y; for (z = 0; z < 2; z++) { if (on < 2) for (i = 0; i <= 90; i++) { u1 = i / 90; x = x0 + (x1 - x0) * u1 - ox; y = fy + y0 + (y1 - y0) * u1 + M.sin(u1 * PI) * 9 + M.sin(u1 * 11 - S.st.clock * 14) * 2.4 * u1; if (z) box(g, RED[i % 13 < 4 ? 3 : 4], x, y, 2, 4); else box(g, INK, x - 1, y - 1, 4, 6); } for (i = 0; i < u.w * 60; i++) { u1 = (i % 20) / 20; x = V.x - 9 + 18 * u1 - ox; y = fy - 43 + M.floor(i / 20) * 7 + M.sin(u1 * PI) * 4; if (z) box(g, RED[i % 9 < 3 ? 3 : 4], x, y, 2, 4); else box(g, INK, x - 1, y - 1, 3, 6); } } });
    meet(V.x - 12, -44, 0.4); yield 0.05; tw(u, 'w', 1, 0.62, 'lin'); S.st.top = 'r'; k.play(P, 'sprint'); k.go(P, cx + 46, 0.3, k.eIO); yield 0.24; k.play(P, 'dz_tap', 0.05, 1, 1); P.flip = true; V.flip = false; k.play(V, 'dz_saw', 0.2, 0, 1); yield 0.1; S.st.top = 'p'; P.flip = false; k.play(P, 'sprint'); P.flip = true; k.go(P, cx - 44, 0.32, k.eIO); yield 0.28; k.play(P, 'dz_tap', 0.05, 1, 1); P.flip = false; V.flip = true; yield 0.04;
    on = 2; k.play(V, 'dz_arm', 0.2, 0, 0); look(1.65, cx - 12); yield 0.3; k.play(P, 'slide', 0.1, 0, 1); k.go(P, cx - 34, 0.08); yield 0.07; k.cut(P, 'dz_low', 0.05); yield 0.05; on = 0; cutHim(0.6); k.slash(V.x - 6, -14, 32, 0.1, 1, 7, 0.4); rag(V.x - 4, -46, RED, 0.7); k.play(V, 'twisted', 0.16); back(V.x + 16, 0.3); yield 0.4;
  });

  // ================================================================== HIS SWORD IS ON THE GROUND
  var GS = { x: 0, y: 0, a: -90, on: false, q: 0, cut: 0.78, up: 1 };      // q: how much it still trembles
  function sword(g, ox, fy) { if (!GS.on) return; var y = fy + GS.y, a = GS.a + M.sin(S.st.clock * 70) * GS.q * 5; brand(g, GS.x - ox, y, a, 44, RED, GS.cut); if (GS.cut < 1) for (var i = 0; i < 9; i++) box(g, i & 1 ? INK : U[3], GS.x - ox - 6 + i * 1.5, fy - 1 - 2 * h3(i, 2, 77), 2, 3); }
  function gone() { if (held && S) { S.st.front = null; S.V.carry = undefined; } held = null; GS.on = false; }
  var DROP = [
    // your wrist turns once, round his. His sword goes up until nobody can see it. You have time to look at each other
    { id: 'turn', hours: '0123', fn: function* () {
      var x = P.x; k.play(P, 'dash', 0.14); k.go(P, V.x - 40, 0.14, k.eIO); k.play(V, 'guard', 0.14, 0, 1); yield 0.14; k.play(P, 'lock'); k.play(V, 'lock'); look(1.8, V.x - 18); sfx('clash_s', 1.1, 0.6); yield 0.24; k.play(P, 'uppercut', 0.12, 1, 2); k.play(V, 'dz_empty', 0.4, 0, 0); V.carry = ''; GS.on = true; GS.cut = 1; GS.q = 0; GS.x = V.x - 14; GS.y = -50; GS.a = 60; tw(GS, 'y', -330, 0.4, 'out'); tw(GS, 'a', 60 + 1080, 0.4, 'lin'); sfx('clang', 1.1); sfx('whoosh_f', 0.8, 0.8); k.spark(V.x - 14, -46, 12, -PI / 2, 1.4, 240, 23, 21); k.hold(0.08); yield 0.3;
      mute(1); o.wind = 0; k.go(P, S.mid - 37, 0.45, k.eIO); k.play(P, 'dz_away', 0.5, 0, 1); k.go(V, S.mid + 32, 0.5, k.eIO); k.play(V, 'dz_empty', 0.5, 0, 1); look(1.35, S.mid, 5); yield 0.6; } },
    // he strikes with all he has at where you were; you give his blade a little more of the way it wants to go
    { id: 'more', hours: '0123', fn: function* () {
      k.play(V, 'tell_S', 0.24, 1, 3); k.play(P, 'dz_lean', 0.2, 0, 1); yield 0.3; k.cut(V, 'strike', 0.12); k.go(V, P.x + 40, 0.12, k.eIn); sfx('swing', 0.5); yield 0.12; k.play(P, 'dz_lead', 0.12, 0, 1); sfx('clang', 0.8); k.spark(P.x + 14, -30, 10, -PI / 2, 2, 200, 23, 21); k.hold(0.07); V.carry = ''; GS.on = true; GS.cut = 1; GS.q = 0; GS.x = P.x + 26; GS.y = -20; GS.a = 200; tw(GS, 'y', -330, 0.42, 'out'); tw(GS, 'a', 200 + 900, 0.42, 'lin'); sfx('whoosh_f', 0.7, 0.8); k.play(V, 'dz_empty', 0.6, 0, 1); k.go(V, V.x + 14, 0.4); look(1.35, S.mid, 6); yield 0.4;
      mute(1); o.wind = 0; k.play(P, 'dz_away', 0.5, 0, 1); k.go(P, S.mid - 37, 0.45, k.eIO); k.go(V, S.mid + 32, 0.5, k.eIO); yield 0.55; } }];
  DF.dropR = function* (S0, sc0, r) {
    var i = LAST.drop = LAST.drop === 0 ? 1 : 0; S = S0; o = S.o; gone(); held = S;
    yield* scene({ fn: function* () {
      yield* DROP[i].fn(); GS.x = P.x + 27; GS.y = -330; GS.a = -90; GS.cut = 0.78; tw(GS, 'y', -34, 0.2, 'in'); sfx('whoosh_s', 0.7, 0.7); yield 0.2; GS.q = 1; tw(GS, 'q', 0, 1.4, 'out'); sfx('clang', 0.42); sfx('stone', 0.6); k.hold(0.1); thud(GS.x, 1); k.spark(GS.x, -2, 12, -PI / 2, 1.5, 200, 23, 21); o.ring = M.max(o.ring || 0, 0.35); sfx('bell_far', 0.5, 0.8); k.play(P, 'dz_away', 0.2, 1, 1); yield 0.6;
      k.play(P, 'dz_away'); k.play(V, 'dz_empty', 0, 1, 2); V.def && k.play(V, 'dz_empty'); look(1.55, S.mid - 2, 3); yield 1.15;
    } }, S0, sc0, r); S.st.cam.zf = 1.55; S.st.cam.hold = S.mid - 2;
  };

  var WAIT = [
    // you draw it out, turn it once and give it to him hilt first
    function* () {
      var x; k.play(P, 'walk'); k.go(P, GS.x - 12, 0.2, k.eLin); yield 0.2; k.play(P, 'dz_pull', 0.5, 0, 1); P.carry = ''; yield 0.2; sfx('draw', 0.7); sfx('stone', 1, 0.5); k.puff(GS.x, 10, false); GS.cut = 1; tw(GS, 'y', -46, 0.26, 'out'); yield 0.3; tw(GS, 'a', -90 - 90, 0.3, 'io'); tw(GS, 'x', P.x + 14, 0.3, 'io'); tw(GS, 'y', -26, 0.3, 'io'); k.play(P, 'dz_give', 0.36, 0, 1); yield 0.36; look(1.75, S.mid + 4, 5);
      x = V.x - 38; k.play(P, 'walk'); k.go(P, x, M.abs(x - P.x) / 60 + 0.05, k.eLin); fx.step = function () { GS.x = P.x + 22; GS.y = -25; }; yield M.abs(x - P.x) / 60 + 0.07; k.play(P, 'dz_give', 0.1, 1, 1); k.play(V, 'dz_reach', 0.4, 0, 1); yield 0.55; fx.step = null; GS.on = false; V.carry = undefined; P.carry = undefined; sfx('tick', 0.8); sfx('bow', 0.9, 0.6); k.play(V, 'dz_bow', 0.8, 0, 2); k.play(P, 'stand', 0.3); k.go(P, P.x - 8, 0.3); look(1.7, S.mid + 6, 3); yield 1.35;
      k.play(V, 'stand', 0.3); k.play(P, 'du_salute', 0.3, 0, 1); k.go(P, S.mid - 31, 0.4, k.eIO); k.go(V, S.mid + 31, 0.4, k.eIO); yield 0.42;
    },
    // you take one step away from it, and look at the horizon instead of at him
    function* () {
      k.play(P, 'du_open', 0.5, 0, 2); yield 0.3; k.play(P, 'walk'); k.go(P, S.mid - 58, 0.55, k.eLin); sfx('step', 0.8, 0.5); yield 0.26; sfx('step', 0.8, 0.5); yield 0.3; k.play(P, 'turnaway', 0.5, 0, 3); look(1.4, S.mid - 8, 4); yield 0.3; k.play(V, 'walk'); k.go(V, GS.x + 17, 0.62, k.eLin); for (var n = 0; n < 2; n++) { sfx('step', 0.6, 0.6); yield 0.31; }
      k.play(V, 'dz_bow', 0.9, 0, 2); sfx('bow', 0.8, 0.6); yield 1.05; k.play(V, 'dz_reach', 0.2, 0, 1); yield 0.18; GS.on = false; V.carry = undefined; sfx('draw', 0.7); sfx('stone', 1, 0.5); k.play(V, 'du_salute', 0.4, 0, 1); k.puff(GS.x, 10, false); k.play(P, 'du_salute', 0.4, 0, 1); yield 0.55; k.go(V, S.mid + 31, 0.34, k.eIO); k.go(P, S.mid - 31, 0.34, k.eIO); yield 0.34;
    }];
  DF.waited = function* (S0, sc0) { var i = LAST.wait = LAST.wait === 0 ? 1 : 0; held = held || S0; try { yield* scene({ fn: WAIT[i] }, S0, sc0, null); } finally { gone(); } };

  // It is over before anybody has seen it, and nothing answers: no wind, no bell. He falls like a man, gets up like one, and fetches his sword himself
  DF.struck = function* (S0, sc0) {
    held = held || S0; try { yield* scene({ fn: function* () {
      var x = V.x, n; o.wind = 0; o.ring = 0; o.hold = false; mute(1); look(1.5, S.mid + 6, 20); k.pose(P, 'dy_past', 0); k.go(P, V.x - 30, 0.04, k.eLin); yield 0.05; sfx('cut_big', 1.2, 0.5); k.pose(P, 'dy_past', 1); V.white = 34; k.play(V, 'gutted', 0.16, 0, 1); k.go(V, x + 8, 0.2); yield 0.3; k.play(V, 'kneel', 0.24, 0, 1); V.carry = ''; yield 0.2; sfx('land', 0.8, 0.5); k.play(V, 'dd_bare', 0.3, 0, 0); yield 0.7;      // no sound of steel in it at all
      k.play(P, 'stand', 0.3); k.go(P, S.mid - 52, 0.5, k.eIO); P.flip = false; look(1.45, S.mid - 2, 3); yield 0.45; k.play(V, 'dz_empty', 0.4, 0, 1); yield 0.42; k.play(V, 'walk'); k.go(V, GS.x + 18, 0.62, k.eLin); for (n = 0; n < 2; n++) { sfx('step', 0.6, 0.4); yield 0.31; } k.play(V, 'dz_reach', 0.3, 0, 1); yield 0.3; GS.on = false; V.carry = undefined; sfx('draw', 0.6, 0.6); k.play(V, 'stand', 0.2); yield 0.42;      // he does not greet you
      k.play(V, 'walk'); k.go(V, S.mid + 31, 0.4, k.eIO); k.play(P, 'walk'); k.go(P, S.mid - 31, 0.4, k.eIO); yield 0.42;
    } }, S0, sc0, null); } finally { gone(); }
  };

  DF.cut = function* (S0, sc0, r) { S = S0; res = r; yield* scene(pick(r.when === 'hips' ? 'hips' : 'foot', r.k), S0, sc0, r); };
  DF.yours = function* (S0, sc0, r) { S = S0; res = r; yield* scene(pick('yours', r.k), S0, sc0, r); };
  var opened = DF.open; DF.open = function (S0, sc0, D0) { held = null; GS.on = false; if (opened) opened(S0, sc0, D0); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
