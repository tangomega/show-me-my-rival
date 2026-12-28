// SHOW ME MY RIVAL 2.0 - the Liar read from his body, room VII: nothing. A page, you, and one red line. Now you are the liar, and this file is what your lies look like.
//   HE       R.Liar7.seven.man (src/rooms/liar_e.js): one stroke that is never lifted, in the pose of his rig. Every cut makes it shorter. His mask nods when he believes you and shakes when he does not.
//   YOU      stand the way he always stood: hips, foot and sword of what you show (R.Watch.drive on your own body). What you show hangs in the air as a stroke of ink, and it fills while your blow falls: when it is full it falls.
//   A LIE THAT WORKS   the stroke and an empty drawing of you go on alone, and he fights that. You come from somewhere else:
//     F  'under'  through the slit of the ground, and up between his feet with the end of him in your hand      'leaf'  the page is turned, and you were on the back of it
//     S  'edge'   up the torn edge of the page and down on what he has tied himself round                       'far'   out of the depth of the page, tiny, then as large as it goes
//     G  'spool'  behind the drawing that he cuts in two: you wind him up on your blade                         'dolls' one drawing behind the other, a chain of them, and the last one is you
//     'star'  once, when half of him is gone: seven drawings at once, all over the page, and he has to reach for every one
//   A LIE THAT DOES NOT: he takes your stroke out of the air, it turns red, and he gives it back to you.
//   He believes every lie once. A lie he knows has his thread round its button, and he lies back: he goes black, and only the part that is true is red. Once in the fight the red runs into your own stroke: what you showed is what he throws.
//   Every cut tears a piece of a room that you have been in into the empty page (tearIn), each larger than the one before; when he cuts you, the last one closes.
//   THE LAST CUT (lastcut): your lie runs through all seven rooms and he is late in every one; one held picture; and his thread is pulled out of him in one line, S up into the corner, G on to your blade, F over your shoulder. The mask hangs alone in the air: from there L.act('unmask') goes on.
//   BEATEN, in any room (LF.lost): one picture of what killed you, then the hand, short; from the second time on the picture alone. A tap ends it.
(function (R) {
  'use strict';
  if (!R.LiarWatch || !R.LiarFlow || !R.Liar7 || !R.Liar7.seven) return;
  var X = R.LiarWatch, LF = R.LiarFlow, W = R.Watch, B = X.body, Z = R.Liar7.seven, M = Math, PI = M.PI, P7 = R.Pal.R7, BONE = P7.bone, INK = P7.night[0], RED = P7.cloth, N = Z.N, tw = Z.tw, mix = Z.mix, sfx = LF.sfx, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var BLACK = [INK, INK, INK, INK, INK], PALE = [0, 0, 0, 0, BONE[5]], GREY = [0, 0, 0, 0, BONE[2]], Q = null, last = 0;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function one(k, u) { var r = { S: 0, G: 0, F: 0 }; r[k] = u; return r; }

  // ------------------------------------------------------------------ the stroke: what you say you will do. Q: { k, x, y, s: size, u: how much of it is there, f: how much of it is full, r: 0..1 it turns red, a: turned }
  function sign(k, u) {
    var a; if (k === 'S') return [18 - 36 * (1 - u) + 6 * M.sin(u * PI), -24 + 46 * u]; if (k === 'F') { a = PI * (0.98 - 1.5 * u); return [20 * M.cos(a), -6 + 24 * M.sin(a)]; }
    a = [[0, -22], [17, -18], [17, 4], [11, 15], [0, 23], [-11, 15], [-17, 4], [-17, -18], [0, -22], [0, 21]]; u *= 8.999; return [mix(a[u | 0][0], a[(u | 0) + 1][0], u % 1), mix(a[u | 0][1], a[(u | 0) + 1][1], u % 1)];
  }
  function strokeOf(q, u) { var l = [], i, p, c = M.cos(q.a || 0), s = M.sin(q.a || 0), n = 28; for (i = 0; i <= n; i++) { if (i / n > u) break; p = sign(q.k, i / n); p[0] *= q.m || 1; l.push([q.x + (p[0] * c - p[1] * s) * q.s, q.y + (p[0] * s + p[1] * c) * q.s]); } return l; }
  var BITS = [];
  function drawQ(g, ox, fy) {
    BITS = BITS.filter(function (f) { return f(g, ox, fy); }); if (!Q || Q.u < 0.12) return; var t = LF.D ? S.st.clock : 0, l = strokeOf(Q, Q.u), f = strokeOf(Q, M.min(Q.u, Q.f)), w = 5.2 * M.sqrt(Q.s); if (Q.off) return;
    Z.thread(g, l, ox, fy, w + 3, t, 0, 0, PALE); if (Q.r < 1) { Z.thread(g, l, ox, fy, 1.4, t, 0, 0, GREY); if (f.length > 1) Z.thread(g, f, ox, fy, w, t, 0, 0, BLACK); } if (Q.r > 0) { f = strokeOf(Q, Q.r * Q.u); if (f.length > 1) Z.thread(g, f, ox, fy, w, t, 0); }
  }

  // ------------------------------------------------------------------ while you look: he, one line
  var S, sc, k, P, V, E;
  function get(s, c) { S = s; sc = c; k = S.kit; P = S.P; V = S.V; E = Z.state(S); }
  function length() { if (S.fx && S.fx.full) { E.f = 1; return; } var c = S.st.clock, f = sc.view.cuts / sc.view.all, d = M.max(0, M.min(0.05, c - last)); last = c; if (E.f === undefined || E.keep !== S) { E.f = f; E.keep = S; } E.f += cl(f - E.f, -d * 0.9, d * 0.9); }
  var draw0 = B.draw, HX = 0;
  B.draw = function (g, s, ox, fy, q) {
    if (!q.line) return draw0.call(B, g, s, ox, fy, q); get(s, R.Scenes.lwatch); var o = E.off, b = sc.b, w = sc.q, t, u, m; length(); more(); E.off = false; E.nod = 1; E.p = null; E.mask = null; E.two = null; HX += (V.x - HX) * 0.2; if (M.abs(V.x - HX) > 30) HX = V.x; S.o.sheetAt = HX - 4;
    if (b && b.yours && w && sc.shown !== null) {
      t = sc.t - w.at; if (Q) Q.f = cl(sc.t / w.fall, 0, 1); if (!w.faith && t > -0.12 && t < 0.42) E.nod = M.cos(M.sin((t + 0.12) * 17) * 1.35);
      if (!w.faith && t > 0) { u = W.ease(t / (0.3 * w.s)); E.two = { say: w.say, true: w.true, u: u }; if (w.true === 'sign' && Q) { Q.r = cl(u * 1.4 - 0.4, 0, 1); Q.s = 0.72 + 0.2 * u; if (u < 1) { m = Z.man(S).h; Z.thread(g, Z.shape(function (v) { v *= M.min(1, u * 1.6); return [mix(m[0], Q.x, v), mix(m[1], Q.y, v) - 22 * M.sin(v * PI) + 3 * M.sin(v * 14 - t * 20)]; }), ox, fy, 4, S.st.clock, 0); } } }
      if (LF.D && !S.hurry) LF.D.look(1.36 + 0.12 * W.ease((sc.t - w.hips) / 0.5), S.mid + 6 + 2 * W.ease((sc.t - w.hips) / 0.5));
    }
    Z.him(S, g, ox, fy, 0); E.off = o; drawQ(g, ox, fy);
  };
  LF.show = function* (s, c, q, half) {      // half: near the end the first lie is no longer enough: he takes it out of the air and waits for the next
    get(s, c); B.drive(P.who); W.drive(P.who); P.watch = { hip: one(q, 0), sword: one(q, 0), amp: 1.15, stir: 0.05, t: 0, way: 0 }; P.lie = one(q, 0); k.halt(P); k.play(P, 'rk_watch'); sfx('draw', 1.2, 0.6); LF.D.look(1.36, S.mid + 6);
    Q = { k: q, x: P.x + 13, y: -76, s: 0.72, u: 0, f: 0, r: 0 }; var u, i; for (i = 1; i <= 12; i++) { u = W.ease(i / 12); P.watch.hip = one(q, u); P.watch.sword = one(q, u); P.lie = one(q, u); Q.u = u; yield 1 / 60; }
    if (half) { yield 0.1; E.vib = 5; sfx('guard_break', 1.6, 0.6); k.shake(2); k.line(V.x - 24, -40, Q.x + 8, Q.y + 4, 2, 0.1, INK, INK); Q.f = 1; burstQ(S.st); yield 0.12; }
  };

  // ------------------------------------------------------------------ what your cuts leave: a piece of a room you have been in, torn into the empty page where the cut went through him. Each is larger than the one before, and when he cuts you the last one closes
  var CARD = {}, KS = ['S', 'G', 'F'];
  function card(n, v) { var c = CARD[n] || (CARD[n] = []); if (!c[v]) { var e = sc.eyes; sc.eyes = false; c[v] = Z.tall(S, n, v); sc.eyes = e; } return c; }      // eyes: the quiet ground behind him belongs to the room, not to a piece of it
  function nth(i) { return 1 + i % 6; }
  function more() { var f = M.floor(S.st.clock * 60), n = nth(sc.F.torn || 0), c = CARD[n]; if (!c || c.length < 3) { if (f % 14 === 0) card(n, c ? c.length : 0); } else if (f % 40 === 0) { for (n = 1; n < 7; n++) if (!CARD[n]) { card(n, 0); break; } } }      // drawn while you look at him, one now and then
  function tearIn(x, y, w) {
    var l = S.o.pieces || (S.o.pieces = []), F = sc.F, i = F.torn || 0, n = nth(i), q = { c: card(n, 0), k: 0.02, x: x, y: M.min(y, -66), r: M.min(215, 88 + i * 20), w: w, s: i }; F.torn = i + 1; S.o.sheetAt = null; l.push(q); if (l.length > 3) l.shift(); tw(q, 'k', 0.45, 0.07, 'out'); q.go = S.st.clock; sfx('screen_cut', 0.7, 0.6);
  }
  function spread() { var l = S.o.pieces, q = l && l[l.length - 1]; if (q && q.go) { q.go = 0; tw(q, 'k', 1, 0.3, 'out'); sfx('curtain', 0.9, 0.5); } }
  function shut() { var l = S.o.pieces, q = l && l[l.length - 1]; if (!q) return; tw(q, 'k', 0, 0.4, 'in'); q.dead = 1; sc.F.torn = M.max(0, (sc.F.torn || 1) - 1); }
  function sweep() { if (S.o.pieces) S.o.pieces = S.o.pieces.filter(function (q) { return !q.dead; }); }

  // ------------------------------------------------------------------ your three buttons remember. A lie that he has seen has his thread round it; catch him lying back, and it snaps
  var TIE = { S: null, G: null, F: null, at: {} };
  function ties(g, c) {
    var U = X.ui, now = R.Engine.real, rs = U.rects(), y0 = c.slide || 0; if (R.Scenes.lwatch !== c || c.i !== 6 || !c.F) return true;
    KS.forEach(function (q, i) {
      var on = !!(c.F.lies && c.F.lies[q]), b = rs[i], a = TIE.at[q] || 0, u, j, l; if (on !== TIE[q]) { if (c.open || !on) { a = TIE.at[q] = on || TIE[q] !== null ? now : 0; if (TIE[q] !== null) sfx(on ? 'yank' : 'string', on ? 1.3 : 1.8, 0.6); TIE[q] = on; } }
      if (on) { if (!c.open || c.shown !== null) return; u = cl((now - a) / 0.4, 0, 1); for (j = 0; j < 4; j++) { l = Z.shape(function (v) { v *= cl(u * 4 - j, 0, 1); return j < 3 ? [b.x - 1 + v * (b.w + 2), y0 + b.y + 5 + j * 3 - v * 3 + M.sin(v * 8 + j * 2) * 0.8] : [b.x + b.w - 8 + 5 * M.sin(v * 7 + now * 3) * v, y0 + b.y + 8 + v * 22]; }); if (u * 4 > j) Z.thread(g, l, 0, 0, 2.4, now, 0); } }
      else if (now - a < 0.5 && a) { u = now - a; for (j = 0; j < 8; j++) { l = []; for (var z = 0; z < 4; z++) l.push([b.x + b.w / 2 + (Z.h(j, 1, 9) - 0.5) * 50 * (1 + u * 2) + z * 3 * M.cos(j + u * 9), y0 + b.y + 10 + Z.h(j, 2, 9) * 40 - 60 * u + 300 * u * u + z * 3 * M.sin(j + u * 9)]); Z.thread(g, l, 0, 0, 2, now, 0); } }
    }); return false;
  }
  LF.ask = function (s, c) { get(s, c); sweep(); if (X.ui.fx.indexOf(ties) < 0) { TIE = { S: null, G: null, F: null, at: {} }; X.ui.fx.push(ties); } };

  // ------------------------------------------------------------------ a scene of this room: his body is the line, the sign of the blow stands over the picture
  function* scene(s, c, res, fn) {
    get(s, c); var st = S.st, q; LF.off(); S.busy = true; st.breathe(false); Z.clean(E); E.w = 0; E.hang = 0; E.th = 3; V.alpha = 0; P.watch = { hip: one('S', 0), sword: one('S', 0), amp: 1, stir: 0, t: 0, way: 0 }; q = S.fx = { back: [], front: [], hook: null }; P.free = V.free = true; k.halt(P); k.halt(V);
    st.behind = function (g, ox, fy) { length(); if (E.ring) Z.him(S, g, ox, fy, -1); q.back.forEach(function (f) { f(g, ox, fy); }); }; st.front = function (g, ox, fy) { V.alpha = 0; if (!E.off) Z.him(S, g, ox, fy, E.ring ? 1 : 0); drawQ(g, ox, fy); q.front.forEach(function (f) { f(g, ox, fy); }); }; st.each = function (dt) { if (q.hook) q.hook(dt); };
    try { yield* fn(res); } finally { res.health(); Q = null; st.each = st.behind = null; Z.clean(E); P.alpha = 1; P.hidden = P.sink = P.airborne = false; P.y = V.y = 0; P.trail = 0; P.flip = false; V.flip = true; S.o.noline = false; k.ts(1); LF.on(); }
  }
  // the moment it hits. who: 'p' you were better. a: how the fold in the page lies
  function hit(res, x, y, a, big) {
    var w = res.won === 'p', d = w ? 1 : -1, z = big || 1; res.health(); Z.fold(S, x, y, d, a); k.hold(0.09 + 0.05 * z); k.shake(4 + 3 * z); k.kick(d * 6, 2); sfx('hit', w ? 0.8 : 0.6); sfx('screen_cut', w ? 1 : 0.7, 0.7); if (w && !res.over) tearIn(x, y, res.k); if (!w) { shut(); P.white = 50; P.hurt = 0.25; k.blood(x, y, 7, PI + 0.35); k.play(P, 'launch', 0.3); } else { E.vib = 9 * z; scraps(x, y, 9 * z | 0); }
  }
  // what is cut off him: ends of thread that curl and fall and lie there for a moment
  function scraps(x, y, n) {
    var l = [], t0 = S.st.clock, i; for (i = 0; i < n; i++) l.push({ x: x, y: y, vx: (Z.h(i, n, 3) - 0.4) * 190, vy: -60 - 150 * Z.h(i, n, 4), a: i * 2, r: 2 + 4 * Z.h(i, n, 5), g: -1 - 3 * Z.h(i, n, 6) }); 
    S.fx.front.push(function (g, ox, fy) { var t = S.st.clock - t0; if (t > 1.6) return; l.forEach(function (q, i) { var Y = q.y + q.vy * t + 260 * t * t, X = q.x + q.vx * t * (1 - t * 0.25), p = [], j, f = Y > q.g ? 0.35 : 1, a = q.a + (f < 1 ? 0 : t * 9); if (t > 1 && i % 3 === (t * 5 | 0) % 3) return; for (j = 0; j < 6; j++) p.push([X + M.cos(a + j * 0.7) * q.r * (1 + (1 - f)), M.min(q.g, Y) + M.sin(a + j * 0.7) * q.r * f - 1]); Z.thread(g, p, ox, fy, 1.7, S.st.clock, 0); }); });
  }

  // ------------------------------------------------------------------ the empty drawing of you: your outline, nothing in it
  var CV = null;
  function blank(g, a, x, y, w, o) {      // a: a body, as it stands
    var q = Z.sheet(S, a, 0, 1, BONE[5]), c = CV || (CV = document.createElement('canvas')), h, i; if (!CV.g) { CV.width = q.width; CV.height = q.height; CV.g = CV.getContext('2d'); } h = CV.g; h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, c.width, c.height); for (i = 0; i < 4; i++) h.drawImage(q, [2, -2, 0, 0][i], [0, 0, 2, -2][i]); h.globalCompositeOperation = 'source-in'; h.fillStyle = R.Pal.hex[INK]; h.fillRect(0, 0, c.width, c.height);
    h.globalCompositeOperation = 'source-over'; h.drawImage(q, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = R.Pal.hex[BONE[3]]; i = M.floor(S.st.clock * 6) % 3; for (var j = 0; j < 30; j++) { h.save(); h.translate(150 + Z.h(j, i, 7) * 220, 210 + Z.h(j, i, 8) * 130); h.rotate(0.9); h.fillRect(0, 0, 14 + 22 * Z.h(j, i, 9), 1); h.restore(); }
    Z.paper(g, c, x, y, w === undefined ? 1 : w, o);
  }
  // It steps out of you and goes on by itself. -> { a: its body, w: how wide it is turned to us, off }
  function ghost(clip) { var a = k.actor(P.who, P.x, P.flip), q = { a: a, w: 1, r: 0, o: null }, old = S.fx.hook; k.play(a, clip || 'tell_' + (Q ? Q.k : 'S'), 0.1, 3, 3); S.fx.hook = function (dt) { if (old) old(dt); k.step(a, dt); }; S.fx.front.push(function (g, ox, fy) { if (!q.off && q.w > 0.02) blank(g, a, a.x - ox, fy + a.y, q.w, { r: q.r, sy: q.sy || 1, clip: q.clip }); }); return q; }
  // your stroke flies at him with it
  function throwQ(x, y, sec) { if (!Q) return; Q.f = 1; tw(Q, 'x', x, sec, 'in'); tw(Q, 'y', y, sec, 'in'); tw(Q, 's', 1, sec, 'in'); }
  function burstQ() { if (!Q) return; var q = Q, l = strokeOf(q, 1), t0 = S.st.clock; Q = null; BITS.push(function (g, ox, fy) { var t = S.st.clock - t0, i; if (t > 0.6 || t < 0) return false; for (i = 0; i + 4 < l.length; i += 4) Z.thread(g, l.slice(i, i + 5).map(function (p) { return [p[0] + (p[0] - q.x) * t * 3 + (i - 12) * t * 3, M.min(-1, p[1] + (p[1] - q.y - 14) * t * 2 + 300 * t * t)]; }), ox, fy, 4 * (1 - t), S.st.clock, 0, 0, BLACK); return true; }); }
  function near(z, x) { var m = k.cam; m.zf = z; m.hold = x; m.fast = 10; }
  function* back(sec) { spread(); Z.home(S, E, sec || 0.24, 'out'); k.play(V, 'idle'); if (E.mask) { /* it goes home with him */ } yield (sec || 0.24) + 0.02; }

  // ================================================================== the lies that work
  var LIES = { S: {}, G: {}, F: {} };
  // You go through the slit between the page and the ground. He holds his Guard up against a drawing; then the ground opens between his feet, and you have the end of him in your hand and run
  LIES.F.under = function* (res) {
    var x = V.x, h0 = { x: 0, on: false }, hs, u = { n: 2.6, r: 15 }, G = ghost(), b = { x: P.x, on: true };
    P.sink = true; k.play(P, 'low'); k.lift(P, 60, 0.12, k.eIn); sfx('curtain', 1.5, 0.6); k.go(P, x + 2, 0.4, k.eIO); near(1.45, (P.x + x) / 2 + 8);
    S.fx.back.push(function (g, ox, fy) { if (!b.on) return; var i; for (i = -9; i < 10; i++) Z.box(g, INK, P.x + i * 2 - ox, fy - 5 * M.cos(i / 9 * 1.57) - 1, 2.5, 8); });      // the ground lifts where you are
    k.cut(G.a, 'strike', 0.24); k.hop(G.a, x - 36, 16, 0.24); throwQ(x - 22, -40, 0.24); E.p = Z.self(x); E.mask = Z.own(V); Z.to(E, Z.roll(x - 13, -30, 21, 2.6, 0), 0.16, 'out'); yield 0.24;
    sfx('clang', 1.2, 0.5); k.shake(2); E.vib = 4; burstQ(); tw(G, 'w', 0.05, 0.2, 'in'); G.o = 1; k.go(G.a, x - 30, 0.2); yield 0.16; b.on = false;      // it is only paper: it folds on his shield
    near(1.65, x - 4); k.halt(P); P.x = x + 4; P.sink = false; P.y = 0; P.flip = true; k.play(P, 'spincut', 0.2, 1, 3); k.hop(P, x - 8, 20, 0.3); k.puff(x, -60, true); k.puff(x + 6, 60, true); yield 0.05; G.off = true; V.x = V.px = x;
    hit(res, x, -20, 1.2); yield 0.12; tw(E.mask, 'y', -74, 0.2, 'out'); yield 0.16;
    hs = Z.rig(P, 11); E.fn = function () { var q = Z.rig(P, 11), a = S.st.clock * 34; h0.x = q[0]; return Z.shape(function (v) { if (v < 0.45) return [mix(q[0], x - 6, v / 0.45), mix(q[1], -24, v / 0.45) - M.sin(v / 0.45 * PI) * 3]; v = (v - 0.45) / 0.55; return [x - 13 + M.cos(a + v * u.n * 6.28) * u.r * (1 - v * 0.7) + 7, -28 + M.sin(a + v * u.n * 6.28) * u.r * (1 - v * 0.7)]; }); };
    P.flip = true; k.play(P, 'sprint'); k.go(P, x - 86, 0.5, k.eIn); sfx('whoosh_f', 0.8); near(1.2, x - 34); tw(u, 'n', 0.6, 0.5, 'in'); tw(u, 'r', 6, 0.5, 'in'); tw(E.mask, 'y', -36, 0.5); for (var i = 0; i < 5; i++) { sfx('string', 0.8 + i * 0.13, 0.4); tw(E.mask, 'w', i & 1 ? 0.95 : -0.95, 0.1); yield 0.1; }      // he spins like a top
    P.flip = false; k.cut(P, 'strike', 0.07); yield 0.07; sfx('draw', 1.8, 0.6); k.shake(2); scraps(P.x + 20, -20, 7); E.fn = null; yield 0.1; yield* back(0.3); yield 0.12;
  };
  // the page is turned while he is busy with the drawing: on its back you have been standing behind him all the time. It is turned once more, and everything is where it was
  function* turnover(at) {
    var u = { k: 0 }; sfx('curtain', 0.8, 0.9);
    S.fx.front.push(function (g, ox, fy) { if (u.k <= 0 || u.k >= 2) return; var a = u.k < 1 ? 184 - 200 * u.k : -16, b = u.k < 1 ? 200 : 184 - 200 * (u.k - 1), y, i, v = M.floor(S.st.clock * 6) % 3, w; for (y = 0; y < fy + 90; y += 3) { i = (Z.h(y, v, 41) - 0.5) * 5 + 14 * M.sin(y / 260 * PI); Z.box(g, INK, a + i - 3, y, b - a + 4, 3); Z.box(g, BONE[5], a + i, y, b - a - 2, 3); w = 10 * Z.h(y, v, 42); Z.box(g, BONE[3], u.k < 1 ? a + i : b + i - w - 6, y, w, 2); if (Z.h(y, v, 43) > 0.6) Z.box(g, BONE[2], a + i + 180 * Z.h(y, 1, 44), y, 9, 1); } });
    tw(u, 'k', 1, 0.13, 'in'); yield 0.14; at(); tw(u, 'k', 2, 0.15, 'out'); yield 0.16;
  }
  LIES.F.leaf = function* (res) {
    var x = V.x, G = ghost(), a = { x: x }, o = S.o; P.alpha = 0; near(1.2, x - 26); k.cut(G.a, 'strike', 0.24); k.hop(G.a, x - 36, 16, 0.24); throwQ(x - 22, -40, 0.24); E.p = Z.self(x); E.mask = Z.own(V); Z.to(E, Z.shape(function (u) { var q = sign('G', u); return [x - 14 + q[0] * 1.3, -30 + q[1] * 1.3]; }), 0.18, 'out'); yield 0.24;
    sfx('clang', 1.2, 0.5); k.shake(2); E.vib = 4; burstQ(); yield 0.13;
    yield* turnover(function () { o.jolt = o.S.t + 9; G.off = true; P.alpha = 1; P.x = P.px = x + 30; P.flip = true; k.play(P, 'tell_F', 0.12, 2, 3); near(1.5, x + 6); }); sfx('silence', 1, 0.5); yield 0.2;      // he is still looking the wrong way
    k.cut(P, 'spincut', 0.08); k.go(P, x + 20, 0.08, k.eIn); yield 0.08; hit(res, x, -16, 0.2); o.jolt = o.S.t + 9; tw(E.mask, 'y', -84, 0.24, 'out'); tw(E.mask, 'x', x - 30, 0.4, 'out'); Z.to(E, Z.rod(x - 60, -62, x - 14, -40), 0.2, 'out'); yield 0.24; near(1.1, x - 20); Z.to(E, Z.zig(x - 74, -2, x - 26, -3, 4, 7), 0.2, 'in'); tw(E.mask, 'y', -6, 0.22, 'in'); yield 0.2; sfx('land', 0.8); k.puff(x - 50, -60, true); k.play(P, 'stand', 0.2); yield 0.16;
    yield* turnover(function () { o.jolt = 0; P.x = P.px = S.mid - 32; P.flip = false; V.x = V.px = S.mid + 34; k.play(P, 'idle'); E.p = Z.zig(V.x + 34, -2, V.x - 14, -3, 4, 7); E.mask.x = V.x - 16; near(1.35, S.mid); }); yield* back(0.24);
  };

  // up the torn edge of the page, on foot, while he ties himself round a Guard with nobody behind it. And down
  LIES.S.edge = function* (res) {
    var x = S.mid - 4, G = ghost(), a = { r: 34, a: 0, n: 0.6, up: 36 }, i, t; near(1, 90); k.play(G.a, 'guard', 0.14, 0, 1); k.go(G.a, x, 0.2); throwQ(x + 4, -30, 0.2);
    P.trail = 0.3; k.play(P, 'leap', 0.12); k.go(P, 34, 0.14, k.eOut); k.lift(P, -64, 0.14, k.eOut); sfx('leap', 1.1, 0.7); E.p = Z.self(V.x); E.mask = Z.own(V); Z.to(E, Z.coil(x, -3, 34, 0.6, 36, 0), 0.2, 'in'); yield 0.15;
    k.play(P, 'sprint'); k.go(P, 92, 0.46, k.eLin); t = { u: 0 }; tw(t, 'u', 1, 0.46, 'lin'); S.fx.hook = (function (h) { return function (dt) { h(dt); if (t.u < 1) { P.y = P.yt = 0; P.y = -Z.torn(P.x); k.halt(P); P.x = mix(34, 92, t.u); } }; })(S.fx.hook); yield 0.06;
    E.ring = true; E.fn = function () { var q = Z.coil(x, -3, a.r, a.n, a.up, a.a); E.mask = { x: q[N - 1][0], y: q[N - 1][1] - 4, w: M.cos(a.a + a.n * 6.28) * 0.9, s: 0.95 }; return q; }; tw(a, 'a', 13, 0.5, 'lin'); tw(a, 'n', 4, 0.4); tw(a, 'r', 13, 0.5, 'in'); for (i = 0; i < 3; i++) { sfx('string', 0.7 + i * 0.2, 0.4); k.puff(P.x, -20, false, P.y); yield 0.13; }
    tw(G, 'w', 0.04, 0.12, 'in'); burstQ(); sfx('curtain', 1.7, 0.6); yield 0.12; tw(a, 'r', 6, 0.1); yield 0.14;      // there is nobody in it. He holds himself
    P.airborne = true; k.play(P, 'aerial', 0.17, 0, 2); near(1.3, x + 6); k.go(P, x - 6, 0.17, k.eIn); k.lift(P, 0, 0.17, k.eIn); sfx('whoosh_s', 0.7); yield 0.17; G.off = true; P.trail = 0; k.halt(P); P.y = 0; P.airborne = false; P.x = x - 15; k.play(P, 'crouchland', 0.5, 0, 1);
    E.fn = null; E.ring = false; V.x = V.px = x + 20; hit(res, x + 4, -24, 1.35); k.line(x + 4, -150, x + 4, 0, 5, 0.2, 23, 23); k.puff(x - 6, -80, true); k.puff(x + 14, 80, true); yield* pieces(x, x + 56);
  };
  // every turn of him is cut through: rings that fall to both sides, and creep back to the mask like hair to a comb
  function* pieces(x, to) {
    var bits = [], i, t = 0, m = E.mask; for (i = 0; i + 7 < N; i += 6) { var q = E.p.slice(i, i + 7), d = q[3][0] < x ? -1 : 1; bits.push({ q: q, vx: d * (40 + 90 * Z.h(i, 1, 61)), vy: -60 - 120 * Z.h(i, 2, 61), x: d * 4, y: 0, f: 0 }); }
    E.off = true; E.mask = { x: m.x, y: m.y, w: 0.9, s: 0.95 }; S.fx.front.push(function (g, ox, fy) { if (t > 1) return; bits.forEach(function (b) { Z.thread(g, b.q.map(function (p) { return [p[0] + b.x, M.min(-1, mix(p[1] + b.y, -1.5, b.f))]; }), ox, fy, 1.9, S.st.clock, 0); }); if (E.mask) Z.face(g, E.mask.x - ox, fy + E.mask.y, E.mask.w, 0.95); });
    var h = S.fx.hook; S.fx.hook = function (dt) { if (h) h(dt); if (!t) bits.forEach(function (b) { b.vy += 460 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.q[3][1] + b.y > -2) { b.vy = 0; b.vx *= 0.8; b.f = M.min(1, b.f + dt * 8); b.y = -2 - b.q[3][1]; } }); };
    tw(E.mask, 'x', to, 0.5, 'out'); tw(E.mask, 'y', -6, 0.5, 'in'); yield 0.55; k.play(P, 'idle', 0.3); near(1.3, S.mid); t = 0.5; bits.forEach(function (b, i) { b.f = 1; tw(b, 'x', to - b.q[3][0], 0.16 + i * 0.02, 'in'); }); for (i = 0; i < 3; i++) { sfx('string', 0.9 + i * 0.12, 0.35); yield 0.1; }
    t = 2; E.off = false; V.x = V.px = to; E.p = Z.zig(to - 10, -1, to + 8, -4, 3, 6); yield* back(0.24);
  }
  // you are very far away, a speck on the page behind him, and you come running
  LIES.S.far = function* (res) {
    var x = V.x, G = ghost(), u = { x: x + 40, y: -34, s: 0.16 }, i; P.alpha = 0; near(1.12, x - 22); k.play(G.a, 'guard', 0.14, 0, 1); throwQ(P.x + 14, -28, 0.16); k.play(P, 'sprint'); P.free = true;
    S.fx.back.push(function (g, ox, fy) { if (u.s > 0.6) return; var j; Z.paper(g, Z.sheet(S, P), u.x - ox, fy + u.y, -1, { s: u.s }); for (j = 0; j < 9; j++) if (Z.h(j, M.floor(S.st.clock * 12), 47) > 0.4) Z.box(g, INK, u.x + j * 3 * u.s + 2 - ox, fy + u.y, 4 * u.s, 0.5); });
    S.fx.front.push(function (g, ox, fy) { if (u.s <= 0.6 || u.off) return; Z.paper(g, Z.sheet(S, P), u.x - ox, fy + u.y, -1, { s: u.s }); });
    E.p = Z.self(x); E.mask = Z.own(V); Z.to(E, Z.shape(function (v) { var a = PI * (1 - 1.9 * v); return [P.x + 8 + 26 * M.cos(a) + v * 6, -22 + 22 * M.sin(a)]; }), 0.24, 'in'); tw(E.mask, 'x', P.x + 30, 0.24); sfx('whoosh_f', 0.9, 0.6); tw(u, 's', 0.42, 0.6, 'lin'); tw(u, 'x', x + 6, 0.6, 'lin'); tw(u, 'y', -14, 0.6, 'lin'); yield 0.24;
    sfx('tick', 0.7); tw(G, 'w', 0.05, 0.14, 'in'); burstQ(); for (i = 0; i < 3; i++) { sfx('step', 1.6 - i * 0.2, 0.25 + i * 0.15); yield 0.12; } tw(E.mask, 'w', 0.9, 0.08);      // he hears steps, and turns his face
    G.off = true; k.play(P, 'aerial', 0.2, 0, 1); sfx('leap', 0.6); tw(u, 's', 2.7, 0.17, 'out'); tw(u, 'y', -66, 0.17, 'out'); tw(u, 'x', x - 16, 0.17); near(1, x - 30); yield 0.18; yield 0.05; u.off = true; P.alpha = 1; i = P.x + 20; P.x = P.px = i + 26; P.flip = true; k.play(P, 'crouchland', 0.4, 0, 1); near(1.35, i);
    hit(res, i - 2, -20, 1.3); E.p = E.p.map(function (q, j) { return [q[0] + (j & 1 ? 2 : -2), q[1]]; }); V.x = V.px = i; Z.to(E, Z.zig(i - 34, -2, i + 20, -2, 2.5, 9), 0.16, 'in'); tw(E.mask, 'y', -6, 0.2, 'in'); tw(E.mask, 'x', i - 40, 0.2); k.puff(i, -90, true); k.puff(i, 90, true); yield 0.5;
    P.flip = false; k.play(P, 'dash', 0.1); k.hop(P, S.mid - 34, 26, 0.26); yield 0.1; Z.to(E, Z.rod(S.mid + 40, -2, S.mid + 6, -2), 0.2, 'io'); tw(E.mask, 'x', S.mid + 38, 0.2); yield 0.2; k.play(P, 'idle'); V.x = V.px = S.mid + 34; near(1.35, S.mid); yield* back(0.22);
  };

  // he cuts the drawing in two, and behind it you hold your Guard. Then your sword is a spool, and he is what goes on it
  LIES.G.spool = function* (res) {
    var x = V.x, G = ghost(), H = null, y = -26, u = { r: 0, a: 0, x: x, y: -30 }, px = P.x, i, c; P.alpha = 0; near(1.45, x - 32); k.cut(G.a, 'feint', 0.3); k.go(G.a, px + 16, 0.26); throwQ(x - 30, -22, 0.26);
    E.p = Z.self(x); E.mask = Z.own(V); Z.to(E, Z.rod(x - 34, -86, x + 2, -2), 0.16, 'out'); tw(E.mask, 'x', x + 6, 0.16); yield 0.2; Z.to(E, Z.rod(px + 10, y, x + 2, -14), 0.07, 'in'); tw(E.mask, 'y', -34, 0.07); sfx('whoosh_s', 1.1); yield 0.07;
    c = { u: 0 }; G.off = true; S.fx.back.push(function (g, ox, fy) { if (c.u < 1) { blank(g, G.a, G.a.x - c.u * 5 - ox, fy + c.u * c.u * 8, 1, { clip: [0, 148, 260, 200], sy: 1 - 0.8 * c.u }); blank(g, G.a, G.a.x - 22 * c.u - ox, fy - 26 * M.sin(c.u * 2.6) + 6, M.cos(c.u * 5), { clip: [0, 0, 260, 148], r: -c.u * 1.5 }); } }); burstQ(); sfx('screen_cut', 1.2, 0.8); tw(c, 'u', 1, 0.8, 'out');
    P.alpha = 1; P.x = P.px = px - 4; k.play(P, 'parry', 0.3, 0, 1); P.trail = 0; hit(res, P.x + 15, y, 0.12, 0.8); k.spark(P.x + 15, y, 14, 0, 2.4, 260, 23, 22); yield 0.3; near(1.7, P.x + 24);
    E.fn = function () { var cx = P.x + 15; return Z.shape(function (v) { if (v < 0.5) { v *= 2; return [cx + M.cos(-u.a + v * u.r * 1.4) * (1 + u.r * v), y + M.sin(-u.a + v * u.r * 1.4) * (1 + u.r * v) * 0.8]; } v = v * 2 - 1; return [mix(cx + M.cos(-u.a + u.r * 1.4) * (1 + u.r), u.x, v), mix(y, u.y + 6, v) - M.sin(v * PI) * 3]; }); }; E.mask = { x: x, y: -34, w: -0.95, s: 0.95 };
    tw(u, 'r', 9, 0.55, 'in'); tw(u, 'a', 26, 0.55, 'in'); tw(u, 'x', P.x + 32, 0.55, 'in'); tw(E.mask, 'x', P.x + 32, 0.55, 'in'); for (i = 0; i < 5; i++) { sfx('tick', 0.8 + i * 0.2, 0.8); k.play(P, i & 1 ? 'parry' : 'guard', 0.12, 0, 1); yield 0.11; }      // round and round, until his face is before yours
    sfx('silence', 1, 0.5); yield 0.16; k.cut(P, 'kick', 0.07); yield 0.07; sfx('kick', 0.8); k.shake(5); k.hold(0.07); Z.fold(S, P.x + 24, -28, 1, 0.1); near(1.15, S.mid); E.fn = null; tw(E.mask, 'x', x + 26, 0.22, 'out'); tw(E.mask, 'y', -52, 0.22, 'out'); Z.to(E, Z.rod(x - 14, -26, x + 24, -50), 0.14, 'out'); scraps(P.x + 26, -26, 6); V.x = V.px = x + 10; yield 0.2; k.play(P, 'idle', 0.2); yield* back(0.24);
  };
  // one drawing of you behind the other, hand in hand, as they are cut out of folded paper. He cuts and cuts. The last one has colours
  LIES.G.dolls = function* (res) {
    var x = S.mid + 50, D = [], n = 3, a = k.actor(P.who, 0, false), px = P.x - 14, i; k.play(a, 'guard', 0.01, 1, 1); near(1.12, S.mid); burstQ(); for (i = 0; i < n; i++) D.push({ x: P.x, w: 0, c: 0 });
    S.fx.front.push(function (g, ox, fy) { D.forEach(function (q, i) { if (q.c >= 1) return; var z = q.c, X = q.x; if (!z) blank(g, a, X - ox, fy, q.w); else { blank(g, a, X - ox, fy, q.w, { clip: [0, 150, 260, 200], sy: 1 - z }); blank(g, a, X + 16 * z - ox, fy - 50 * M.sin(z * 2.2) + 30 * z * z, q.w * M.cos(z * 6), { clip: [0, 0, 260, 150], r: z * 1.4 }); } }); });
    P.x = P.px = px; k.play(P, 'guard', 0.2, 0, 1); E.p = Z.self(V.x); E.mask = Z.own(V); Z.to(E, Z.rod(x + 22, -84, x + 4, -2), 0.26, 'out'); tw(E.mask, 'x', x + 2, 0.26); for (i = 0; i < n; i++) { D[i].x = px + 23 * i; tw(D[i], 'x', px + 23 * (i + 1), 0.09, 'out'); tw(D[i], 'w', 1, 0.09, 'out'); sfx('curtain', 1.4 + i * 0.2, 0.7); yield 0.09; } yield 0.12;
    for (i = n - 1; i >= 0; i--) { Z.to(E, Z.rod(D[i].x - 10, i & 1 ? -4 : -40, x + 4, -22), 0.06, 'in'); sfx('whoosh_s', 1.2 + 0.1 * (n - i), 0.7); yield 0.065; sfx('screen_cut', 1.3 + 0.12 * (n - i), 0.6); tw(D[i], 'c', 1, 0.6, 'out'); k.shake(2); x -= 9; tw(E.mask, 'x', x, 0.1); if (i) { Z.to(E, Z.rod(D[i].x + 10, i & 1 ? -70 : -12, x + 4, -22), 0.09, 'out'); yield 0.1; } }      // tick, tick, tick
    yield 0.05; Z.to(E, Z.rod(P.x + 15, -26, x + 2, -20), 0.05, 'in'); yield 0.055; k.play(P, 'parry', 0.2, 0, 1); hit(res, P.x + 16, -26, 0.15); k.spark(P.x + 16, -26, 18, 0, 2.6, 280, 23, 22); Z.to(E, Z.zig(P.x + 16, -26, x, -24, 9, 6), 0.12, 'out'); near(1.4, P.x + 34); yield 0.4;
    k.cut(P, 'strike', 0.08); yield 0.08; sfx('cut_big', 1); k.shake(3); near(1.25, S.mid); Z.to(E, Z.rod(x + 34, -30, x + 2, -50), 0.12, 'out'); tw(E.mask, 'x', x + 14, 0.14, 'out'); scraps(P.x + 30, -26, 6); yield 0.16; V.x = V.px = x + 8; k.play(P, 'idle', 0.2); yield* back(0.24);
  };

  // he comes as a lance, and it bends on your Guard: now you have a bow, and he is it. You draw him, and you let go
  LIES.G.bow = function* (res) {
    var x = V.x, G = ghost(), u = { d: 0, x: P.x + 20 }, i; near(1.3, x - 26); k.play(G.a, 'guard', 0.12, 0, 1); tw(G, 'w', 0.04, 0.22, 'in'); throwQ(x - 26, -26, 0.2); E.p = Z.self(x); E.mask = Z.own(V); Z.to(E, Z.rod(x + 46, -30, x - 6, -26), 0.18, 'out'); tw(E.mask, 'x', x + 24, 0.18); k.play(P, 'guard', 0.16, 0, 1); yield 0.2;
    Z.to(E, Z.rod(P.x + 60, -28, P.x + 15, -26), 0.07, 'in'); tw(E.mask, 'x', P.x + 44, 0.07); tw(E.mask, 'y', -44, 0.07); sfx('whoosh_s', 1.2); yield 0.07; G.off = true; burstQ(); k.play(P, 'parry', 0.2, 0, 1); u.x = P.x + 17; hit(res, u.x, -26, 1.4, 0.7); k.spark(u.x, -26, 14, 0, 2.6, 260, 23, 22);
    function bow() { return Z.shape(function (v) { var a = (v - 0.5) * 2; return [u.x + 30 * a * a * (0.4 + u.d) - (1 - M.abs(a)) * u.d * 5, -30 + a * (44 - 10 * u.d)]; }); } Z.to(E, bow(), 0.1, 'out'); tw(E.mask, 'y', -40, 0.12); near(1.55, u.x + 8); yield 0.16; E.fn = bow;
    k.play(P, 'graspwrist', 0.3, 0, 2); tw(u, 'd', 1, 0.42, 'out'); tw(E.mask, 'x', u.x + 34, 0.42); for (i = 0; i < 4; i++) { sfx('tick', 0.8 + i * 0.25, 0.8); E.vib = 1 + i; yield 0.105; } sfx('silence', 1, 0.6); yield 0.12;      // it creaks
    E.fn = null; near(1, S.mid + 6); sfx('string', 0.6, 1); k.shake(5); k.hold(0.05); k.play(P, 'pushaside', 0.18, 0, 2); Z.fold(S, u.x + 12, -34, 1, 0.3); Z.to(E, Z.rod(u.x + 120, -96, u.x + 60, -60), 0.09, 'out'); tw(E.mask, 'x', 172, 0.12, 'out'); tw(E.mask, 'y', -112, 0.12, 'out'); scraps(u.x + 8, -30, 7); yield 0.16;
    Z.to(E, Z.zig(168, -4, 132, -2, 4, 8), 0.24, 'in'); tw(E.mask, 'y', -7, 0.26, 'in'); tw(E.mask, 'x', 150, 0.26); yield 0.25; k.puff(150, 60, true); sfx('land', 1.3, 0.6); E.vib = 6; V.x = V.px = S.mid + 40; k.play(P, 'idle', 0.2); yield 0.1; yield* back(0.24);
  };

  // ------------------------------------------------------------------ once: half of him is gone. Seven of you, all over the page, and he has only one line to hold them with. And none of them is you: you are on this side of the paper
  function* star(res) {
    var x = S.mid, D = [], i, a = k.actor(P.who, 0, false), c = { y: -40, x: x }, tip = [], u = { s: 0, x: x - 40, y: 250, a: 0 }, big = 0; k.play(a, 'strike', 0.01, 1, 1); P.alpha = 0; near(1, 90); var seen = R.Save.data.seen, old = seen.lw_star, n0 = sc.taps, hot = true; seen.lw_star = true; S.fx.hook = function () { if (old && hot && sc.taps > n0) k.ts(4); }; throwQ(P.x, -70, 0.1); sfx('silence', 1, 0.6);
    for (i = 0; i < 7; i++) { var A = PI + i / 6 * PI; D.push({ a: A, x: x + M.cos(A) * 74, y: -34 + M.sin(A) * 104 + 32 * M.abs(M.cos(A)), w: 0, s: 1 }); tip.push([x, -40]); }
    S.fx.back.push(function (g, ox, fy) { D.forEach(function (q) { if (q.w > 0.03) { a.flip = q.x > x + 2; blank(g, a, q.x - ox, fy + M.min(0, q.y), q.w, { s: 0.85 }); } }); });
    burstQ(); E.p = Z.self(V.x); E.mask = Z.own(V); Z.to(E, Z.roll(x, -40, 9, 2, 0), 0.3); tw(E.mask, 'x', x, 0.3); tw(E.mask, 'y', -40, 0.3); for (i = 0; i < 7; i++) { tw(D[(i * 3) % 7], 'w', 1, 0.16, 'out'); sfx('curtain', 1.1 + i * 0.12, 0.5); yield 0.07; } yield 0.12;
    E.fn = function () { return Z.shape(function (v) { var j = M.min(6, v * 7 | 0), w = v * 7 - j, z = 1 - M.abs(w * 2 - 1), b = 5 * M.sin(w * 6.28); if (v >= 1) z = 0; return [mix(x, tip[j][0], z) - M.sin(D[j].a) * b, mix(-40, tip[j][1], z) + M.cos(D[j].a) * b]; }); };
    for (i = 0; i < 7; i++) { (function (j) { var o = { u: 0 }, q = D[j]; tw(o, 'u', 1, 0.09, 'in'); tip[j] = { get 0() { return mix(x, q.x, o.u); }, get 1() { return mix(-40, M.min(-16, q.y - 22), o.u); } }; tw(E.mask, 'w', q.x < x ? -0.95 : 0.95, 0.06); q.go = o; })([0, 6, 2, 4, 1, 5, 3][i]); yield 0.1; sfx('string', 0.6 + i * 0.12, 0.7); sfx('tick', 1.2, 0.5); k.shake(1 + i * 0.4); }
    E.vib = 5; yield 0.12; for (i = 0; i < 7; i++) { tw(D[i], 'w', 0.02, 0.18, 'in'); } sfx('curtain', 0.7, 0.9); yield 0.22; tw(E.mask, 'w', 0.95, 0.1); sfx('silence', 1, 1); E.vib = 1; yield 0.42;      // seven times nobody. He holds the page in all its corners, and he cannot let go
    k.play(P, 'tell_S', 0.4, 0, 3); S.fx.front.push(function (g, ox, fy) { if (big) return; Z.paper(g, Z.sheet(S, P), u.x - ox, fy + u.y, 1, { s: 3.6 }); }); tw(u, 'y', 92, 0.42, 'out'); sfx('leap', 0.4, 0.8); tw(E.mask, 'y', -50, 0.4); yield 0.62;      // out of the lower edge of the picture, as large as we are
    k.cut(P, 'strike', 0.09); tw(u, 'x', x - 18, 0.1, 'in'); yield 0.1; hot = false; k.ts(1); hit(res, x, -46, 0.55, 1.6); k.line(x - 120, 34, x + 120, -128, 11, 0.3, 23, 23); k.line(x - 120, 40, x + 120, -122, 3, 0.4, INK, INK); E.fn = null; Z.to(E, E.p.map(function (q, j) { return [q[0] + (Z.h(j, 1, 3) - 0.5) * 44, q[1] + (Z.h(j, 2, 3) - 0.3) * 30]; }), 0.1, 'out'); scraps(x - 30, -70, 9); scraps(x + 30, -70, 9); yield 0.34; tw(u, 'y', 260, 0.3, 'in');
    Z.to(E, Z.shape(function (v) { return [x - 60 + 120 * v, -2 - 5 * M.abs(M.sin(v * 31))]; }), 0.3, 'in'); tw(E.mask, 'y', -6, 0.3, 'in'); yield 0.32; big = 1; sfx('land', 0.5); k.shake(4); P.alpha = 1; P.x = P.px = S.mid - 32; k.play(P, 'crouchland', 0.3, 0, 1); k.puff(P.x, -50, true); yield 0.3; k.play(P, 'idle', 0.2); V.x = V.px = S.mid + 34; near(1.3, S.mid); tw(E.mask, 'x', V.x, 0.24); yield* back(0.3);
  }

  // ------------------------------------------------------------------ the last cut: the greatest swindle. One lie runs through all seven rooms, and in each of them he believes it, every time a little later; and you walk past him, large, on this side of it, without any haste.
  // Then the page is white, and everything stands still for as long as a breath can be held. Then his thread is pulled out of him, all of it, in one line. The staging is your last blow's: S you are past him, and it is over; G he has run on to your blade himself; F he is holding your picture, and you have the end of him over your shoulder
  var END = null, AT = [[46, 0], [140, -26], [60, -58], [150, 0], [30, -22], [112, -72], [66, 0]], OPEN = [0, 0.62, 1.12, 1.55, 1.92, 2.22, 2.46], LATE = [0.34, 1.0, 1.56, 2.06, 2.46, 2.8, 3.14];
  function* lastcut(res) {
    var seen = R.Save.data.seen, old = seen.lw_last, n0 = sc.taps, x0 = S.mid - 90, D = [], a = k.actor(P.who, 0, false), show = Q ? Q.k : res.show || 'S', u = { x: -44, y: 70, off: 0 }, i, t = 0, o = 0, l = 0, tip, foot, m, p, q, x, c; seen.lw_last = true; S.fx.hook = function (dt) { if (old && sc.taps > n0) k.ts(3.4); k.step(P, dt); }; S.fx.full = true; E.f = 1; E.th = 6;
    k.play(a, 'tell_' + show, 0.01, 2, 2); burstQ(); P.alpha = 0; k.play(P, 'walk'); near(1, S.mid); E.p = Z.self(V.x); E.mask = Z.own(V); S.o.sheetAt = null; S.o.pieces = []; for (i = 0; i < 6; i++) card(i + 1, 0);
    S.fx.front.push(function (g, ox, fy) {
      D.forEach(function (d) { if (d.w > 0.03) { a.flip = d.x > tipX(); blank(g, a, d.x - ox, fy + d.y, d.w, { s: 1.15 }); } if (d.hit) { var z = S.st.clock - d.hit; if (z < 0.8) { a.flip = d.x > S.mid; blank(g, a, d.x - ox, M.min(fy, fy + d.y + 160 * z * z), 1, { s: 1.15, r: 0.5 * z, clip: [0, 145, 260, 200] }); blank(g, a, d.x + 22 * z - ox, M.min(fy + 20, fy + d.y - 60 * z + 220 * z * z), M.cos(z * 5), { s: 1.15, r: -1.6 * z, clip: [0, 0, 260, 145] }); } } });
      if (!u.off) Z.paper(g, Z.sheet(S, P), x0 + u.x - ox, fy + u.y, 1, { s: 2.7 });
    });
    function tipX() { return tip ? tip[0] : V.x; }
    tw(u, 'x', 236, 3.3, 'lin');
    while (t < 3.3) {
      if (o < 7 && t >= OPEN[o]) {
        i = AT[o]; q = { x: x0 + i[0], y: i[1], w: 0, hit: 0 }; D.push(q); tw(q, 'w', 1, 0.08, 'out');
        if (o < 6) { c = { c: card(o + 1, 0), k: 0.1, x: q.x, y: q.y - 34, r: 330, w: KS[(o + 2) % 3], s: o + 3 }; S.o.pieces.push(c); tw(c, 'k', 1, 0.13, 'in'); if (S.o.pieces.length > 2) S.o.pieces.shift(); } else { S.o.pieces = S.o.pieces.slice(-1); tw(S.o.pieces[0], 'k', 0, 0.16, 'in'); }
        sfx('curtain', 0.9 + o * 0.13, 0.7); sfx('step', 0.6, 0.5); o++;
      }
      if (l < 7 && t >= LATE[l]) {      // there he is, one lie behind
        q = D[l]; tip = [q.x, q.y - 34]; foot = [q.x + (q.x < S.mid ? 52 : -52), M.min(-2, q.y + 6)]; Z.to(E, Z.rod(foot[0], foot[1], tip[0] + (q.x < S.mid ? -16 : 16), tip[1]), 0.075, 'in'); tw(E.mask, 'x', foot[0], 0.075); tw(E.mask, 'y', foot[1] - 30, 0.075); tw(E.mask, 'w', q.x < S.mid ? -0.95 : 0.95, 0.06); q.at = t + 0.075; l++; sfx('whoosh_s', 1 + l * 0.08, 0.6);
      }
      for (i = 0; i < D.length; i++) { q = D[i]; if (q.at && !q.hit && t >= q.at) { q.hit = S.st.clock; q.w = 0; E.vib = 3; sfx('screen_cut', 0.9 + i * 0.1, 0.5); k.shake(1.5); } }
      yield 1 / 60; t += 1 / 60;
    }
    // the held cut
    S.o.pieces = []; u.off = 1; E.th = 4; D.length = 0; x = V.x = V.px = S.mid + 4; E.a = E.b = E.fn = null; E.m = 0; P.alpha = 1; P.trail = 0; i = S.mid + (res.k === 'S' ? 14 : res.k === 'G' ? -4 : 12); c = res.k === 'F' ? 1.25 : 1.5; near(c, i); k.cam.zt = c; k.cam.foc = i;
    p = Z.man(S).p.map(function (q) { return q.slice(); }); m = Z.own(V);
    if (res.k === 'S') { P.x = P.px = x + 40; P.flip = false; k.play(P, 'strike', 0.01, 3, 3); p.forEach(function (q) { if (q[1] < -30) { q[0] += 6; q[1] += 2; } }); m.x += 6; c = [[x - 40, -13], [x + 84, -52]]; }
    else if (res.k === 'G') { P.x = P.px = x - 32; P.flip = false; k.play(P, 'guard', 0.01, 1, 1); p = p.map(function (q) { var z = cl(-q[1] / 60, 0, 1); return [M.max(x - 20, q[0] - 20 * z * z), q[1] * 0.92]; }); m.x -= 14; m.y += 3; c = [[x - 17, 4], [x - 17, -96]]; }
    else { P.x = P.px = x + 44; P.flip = false; k.play(P, 'turnaway', 0.01, 2, 2); q = { x: x - 24, y: 0, w: 1, hit: 0 }; D.push(q); a.flip = false; for (i = 0; i < 12; i++) { p[i] = [x - 24 + 17 * M.cos(i / 11 * 5.4 + 0.4), -27 + 7 * M.sin(i / 11 * 5.4 + 0.4)]; } p.forEach(function (q) { if (q[0] > x + 10 && q[1] > -14) { var u = cl((q[0] - x - 10) / 30, 0, 1); q[1] = mix(q[1], -35, u * u * (3 - 2 * u)); } });      // the end of him lies over your shoulder already
      c = [[x + 60, 2], [x - 60, -58]]; }
    tip = [x + 90, 0]; E.p = p; E.mask = { x: m.x, y: m.y, w: -0.95, s: 0.95 }; E.vib = 0; E.nod = 1; yield 1 / 60; res.health(); Z.fold(S, res.k === 'G' ? x - 17 : x, -28, 1, res.k === 'S' ? -0.3 : res.k === 'G' ? 1.5 : 0.75); k.line(c[0][0], c[0][1], c[1][0], c[1][1], 6, 0.12, 23, 23); k.line(c[0][0], c[0][1], c[1][0], c[1][1], 1.5, 0.5, INK, INK); sfx('cut_big', 0.7); sfx('silence', 1, 1); yield 0.06; k.hold(old ? 0.8 : 1.15); yield 0.05;
    yield* pull(res.k, x, p, old); END = { x: E.mask.x, y: E.mask.y, h: x, bare: 1 };
  }
  // The line leaves him by its end and runs along a way that is laid out before it: his body is only the first piece of that way
  function* pull(b, x, body, old) {
    var way, L, d = [0], i, w, s = { a: 0, z: 0 }, n = 0, far = [], h, e0; k.play(P, b === 'S' ? 'sheathe7' : b === 'G' ? 'parry' : 'offhand', 0.4, 0, 2); sfx('string', 0.35, 0.9); yield 0.12;
    if (b === 'S') { k.play(P, 'tell_S', 0.26, 0, 3); for (i = 0; i <= 24; i++) { w = i / 24; far.push([mix(body[0][0], x + 190, w), body[0][1] - 260 * w * w - 26 * M.sin(w * PI)]); } }
    else if (b === 'G') { h = [P.x + 15, -34]; for (i = 0; i <= 120; i++) { w = i / 120; e0 = M.min(1, w * 6); far.push([mix(body[0][0], h[0] + M.cos(i * 0.62) * (4 + 3.5 * M.sin(w * PI)), e0), mix(body[0][1], h[1] + 20 - 30 * w + M.sin(i * 0.62) * 2, e0)]); } }
    else { P.flip = false; for (i = 0; i <= 24; i++) { w = i / 24; far.push([mix(body[N - 1][0], x + 230, w), w < 0.2 ? mix(body[N - 1][1], -33, w * 5) : -33 - 4 * M.sin((w - 0.2) * 9)]); } }
    way = b === 'F' ? body.concat(far) : body.slice().reverse().concat(far); for (i = 1; i < way.length; i++) d.push(d[i - 1] + M.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1])); L = d[N - 1]; w = d[d.length - 1];
    function at(v) { var j = 0, z = d.length - 1, q; while (j + 1 < z) { q = (j + z) >> 1; if (d[q] <= v) j = q; else z = q; } q = cl((v - d[j]) / ((d[z] - d[j]) || 1), 0, 1); return [mix(way[j][0], way[z][0], q), mix(way[j][1], way[z][1], q)]; }
    if (b === 'G') tw(E, 'th', 2, 0.8); E.fn = function () { var a = s.z * L, e = L + s.a * (w - L); if (b !== 'G') a = s.z * L + n * (w - L); return Z.shape(function (v) { return at(mix(e, a, v)); }); }; tw(s, 'a', 1, 0.95, 'in'); tw(s, 'z', 1, 1.35, 'in'); if (b === 'F') { k.play(P, 'walk'); k.go(P, P.x + 26, 1.4, k.eLin); near(1, S.mid + 14); }
    for (i = 0; i < 9; i++) { sfx('string', 0.5 + i * 0.16, 0.35 + i * 0.05); if (i > 2) E.mask.w = -0.95 + 0.25 * M.sin(i * 2); if (i === 5) tw(E.mask, 'y', E.mask.y + 3, 0.1); yield 0.15; }
    tw(E.mask, 'w', 0.9, 0.16); if (b !== 'G') { k.shake(1); sfx('yank', 0.8, 0.8); for (i = 1; i <= 12; i++) { n = i / 12 * i / 12; yield 1 / 60; } } else { k.play(P, 'guard', 0.2, 0, 1); sfx('lock', 0.7, 0.8); } yield old ? 0.2 : 0.5; E.off = true; S.st.nil = 0;
  }

  // ================================================================== the lies that do not work. He reaches up and takes your stroke out of the air
  var TOLD = {};
  function* take(res, x, y) {
    if (!Q) Q = { k: res.show || res.real, x: P.x + 24, y: -72, s: 0.72, u: 1, f: 1, r: 0 }; Q.u = 1; Q.f = 1; var h = Z.man(S), c = { u: 0 }; k.play(P, 'tell_' + (res.k || 'S'), 0.16, 0, 3); near(1.3, S.mid); sfx('tick', 0.6, 0.8); E.nod = 0.95; E.p = Z.self(V.x); Z.to(E, h.p.map(function (q, i) { var w = M.max(0, 1 - i / 14); return [mix(q[0], Q.x + 6, w), mix(q[1], Q.y + 8, w)]; }), 0.14, 'out'); E.mask = Z.own(V); yield 0.13;
    tw(Q, 'r', 1, 0.16, 'lin'); sfx('yank', 1.2, 0.6); yield 0.17; Q.k = res.real; if (res.real === 'S') Q.m = -1; k.shake(1); tw(Q, 's', 1.15, 0.1, 'out'); sfx({ S: 'draw', G: 'lock', F: 'whoosh_f' }[res.real], 0.8, 0.8); yield 0.14;      // it is his now, and it is whatever he likes
  }
  function* fallen(sec) { k.play(V, 'idle'); yield sec; k.halt(P); P.y = 0; P.airborne = false; k.play(P, 'rise', 0.3); if (E.p) Z.home(S, E, 0.24); yield 0.3; }
  TOLD.S = function* (res) {      // as long as the page is high
    yield* take(res); var x = P.x; tw(Q, 's', 2.5, 0.2, 'out'); tw(Q, 'y', -96, 0.2, 'out'); tw(Q, 'x', x + 44, 0.2, 'out'); tw(Q, 'a', 0.5, 0.2, 'out'); near(1, 90); sfx('leap', 0.5, 0.6); yield 0.27; tw(Q, 'a', 0.1, 0.09, 'in'); tw(Q, 'x', x + 8, 0.09, 'in'); tw(Q, 'y', -46, 0.09, 'in'); sfx('whoosh_s', 0.6); yield 0.09;
    hit(res, x, -26, 0.85, 1.3); k.go(P, x - 26, 0.34, k.eOut); k.hop(P, x - 26, 16, 0.34); yield 0.36; k.play(P, 'tumble', 0.3); tw(Q, 'u', 0.1, 0.2); Z.home(S, E, 0.2); yield* fallen(0.24);
  };
  TOLD.G = function* (res) {      // a door that is shut in your face, and goes on
    yield* take(res); var x = P.x, w = { s: 1 }; tw(Q, 'x', x + 40, 0.14, 'out'); tw(Q, 'y', -36, 0.14, 'out'); tw(Q, 's', 1.55, 0.14, 'out'); k.cut(P, HIS[res.k || 'S'], 0.2); k.go(P, x + 14, 0.2, k.eIn); yield 0.2; hit(res, x + 22, -30, 1.3); sfx('clang', 0.6); yield 0.2;
    P.alpha = 0; k.play(P, 'gutted', 0.4, 0, 1); S.fx.front.push(function (g, ox, fy) { if (P.alpha) return; Z.paper(g, Z.sheet(S, P), P.x - ox, fy + P.y, w.s, { sy: 1 + (1 - w.s) * 0.25 }); }); tw(w, 's', 0.36, 0.12, 'out'); k.go(P, 26, 0.34, k.eIn); tw(Q, 'x', 46, 0.34, 'in'); sfx('shove', 0.7); near(1.05, 80); for (var i = 0; i < 3; i++) { k.puff(P.x, 60, false); yield 0.11; }
    k.shake(6); sfx('stone', 0.8); Z.fold(S, 20, -30, -1, 1.4); yield 0.24; tw(Q, 'x', S.mid + 26, 0.24, 'in'); tw(Q, 's', 0.3, 0.24, 'in'); tw(w, 's', 1, 0.3, 'back'); yield 0.24; Q = null; P.alpha = 1; k.play(P, 'stagger', 0.3); Z.home(S, E, 0.24); yield 0.3;      // flat as he is, for a moment
  };
  TOLD.F = function* (res) {      // under your feet, and up: you hang on it by your boots
    yield* take(res); var x = P.x, w = { r: 0, y: 0 }; k.cut(P, HIS[res.k || 'G'], 0.24); tw(Q, 'y', -10, 0.15, 'in'); tw(Q, 'x', x - 4, 0.17, 'in'); tw(Q, 'a', 0.4, 0.17); yield 0.17; hit(res, x, -10, 0.15); yield 0.12; P.alpha = 0; k.play(P, 'flung');
    S.fx.front.push(function (g, ox, fy) { if (P.alpha) return; var c = M.cos(w.r), s = M.sin(w.r); Z.paper(g, Z.sheet(S, P), P.x + s * 20 - ox, fy + w.y - 20 + c * 20, 1, { r: -w.r }); }); near(1, 90); tw(Q, 's', 1.4, 0.2); tw(Q, 'y', -84, 0.26, 'out'); tw(w, 'y', -86, 0.26, 'out'); tw(w, 'r', PI, 0.26, 'out'); sfx('yank', 0.7); yield 0.32; tw(w, 'r', PI + 0.35, 0.14); yield 0.14; tw(w, 'r', PI - 0.25, 0.16); sfx('string', 0.6, 0.6); yield 0.17;
    tw(Q, 'u', 0.1, 0.1); tw(w, 'y', 0, 0.17, 'in'); yield 0.17; tw(w, 'r', PI * 1.5, 0.05); k.shake(5); sfx('land', 0.5); k.puff(x, -70, true); k.puff(x, 70, true); yield 0.1; P.alpha = 1; k.play(P, 'tumble', 0.2); yield* fallen(0.24);
  };
  function* tie(res) {      // the same from both: the two strokes meet in the air, and both break
    var x = S.mid; if (Q) { Q.f = 1; tw(Q, 'x', x - 6, 0.12, 'in'); tw(Q, 'y', -36, 0.12, 'in'); } k.cut(P, HIS[res.k], 0.12); E.p = Z.self(V.x); E.mask = Z.own(V); Z.to(E, Z.rod(x + 2, -40, V.x + 4, -8), 0.12, 'in'); yield 0.12; res.health(); burstQ(); k.spark(x, -36, 18, -PI / 2, 3, 260, 23, 22); k.hold(0.07); k.shake(3); sfx('clash_g', 0.9); Z.to(E, Z.zig(x + 14, -44, V.x + 6, -4, 5, 5), 0.1, 'out'); k.play(P, 'skid', 0.24); k.go(P, P.x - 12, 0.24, k.eOut); yield 0.26; yield* back(0.2);
  }

  // ================================================================== which of them
  // the plain blows of this room, on the stage's own way (R.Fort.add)
  function* old(s, c, res, id, w) {
    get(s, c); LF.off(); var st = S.st; Q = null; P.watch = { hip: one('S', 0), sword: one('S', 0), amp: 1, stir: 0, t: 0, way: 0 }; V.alpha = 0; E.off = false; Z.clean(E); E.w = E.hang = 0; st.behind = function (g, ox, fy) { length(); if (E.back || E.ring) Z.him(S, g, ox, fy, E.ring ? -1 : 0); }; st.front = function (g, ox, fy) { V.alpha = 0; if (!E.back) Z.him(S, g, ox, fy, E.ring ? 1 : 0); };
    try { yield* S.exchange({ p: res.k || ({ S: 'F', G: 'S', F: 'G' })[res.real], r: res.real, won: res.won, w: w, dmg: w }, { id: id, hit: function () { res.health(); } }); } finally { res.health(); st.behind = null; Z.clean(E); P.alpha = 1; LF.on(); }
  }
  var TRUE = { S: 'unwound', G: 'rule', F: 'carpet' }, HISOLD = { S: 'pluck', G: 'shears', F: 'turned' }, used = {}, was = null;
  function next(key, l) { var n = used[key] = (used[key] === undefined ? (key.charCodeAt(1) & 1) : used[key] + 1) % l.length; return l[n]; }      // one after the other: nothing twice before the rest has been seen
  var y0 = LF.yours, h0 = LF.his, a0 = LF.aside;
  LF.yours = function* (s, c, res) {
    if (c.i !== 6) return yield* y0(s, c, res); if (res.over) return yield* scene(s, c, res, lastcut); if (was !== c.F && c.F.cuts * 2 <= c.F.all && !res.honest) { was = c.F; return yield* scene(s, c, res, star); }
    if (res.honest) return yield* old(s, c, res, TRUE[res.k], 5); yield* scene(s, c, res, LIES[res.k][next('p' + res.k, Object.keys(LIES[res.k]))]);
  };
  LF.his = function* (s, c, res) { if (c.i !== 6) return yield* h0(s, c, res); var w = next('r' + res.real, ['told', 'old']); if (w === 'told') yield* scene(s, c, res, TOLD[res.real]); else yield* old(s, c, res, HISOLD[res.real], 5); };
  LF.aside = function* (s, c, res) { if (c.i !== 6) return yield* a0(s, c, res); yield* scene(s, c, res, tie); };
  // From the last cut into the unmasking without a seam: the mask hangs where it was, the red lies where it fell. Once seen, taps make it run
  LF.last = function* (s, c) {
    var seen = R.Save.data.seen, again = !!seen.lw_unmask, d = c.o.record || ['S', 'G', 'F', 'G', 'S', 'G']; seen.lw_unmask = true; LF.off(); s.st.front = null;
    yield* R.Liar7.act(s, 'unmask', { end: END || { x: s.V.x, y: -52, h: s.V.x }, again: again, record: d, names: c.o.names || [], taps: function () { return c.taps; }, ask: function* () { s.kit.ts(1); c.choice = null; c.choosing = true; yield function () { return c.choice !== null; }; c.choosing = false; sfx('seal'); return c.choice; }, leave: function (end) { END = null; c.o.done({ won: true, F: c.F, i: 6, end: end }); } }, true); END = null;
  };
  // You are beaten in this room: nobody can shake hands with a line, so he puts his body on for it, from the feet up, like a coat
  var l0 = LF.lost;
  LF.lost = function* (s, c, res) {
    if (c.i !== 6) return yield* l0(s, c, res); get(s, c); LF.off(); var st = S.st, u = { y: 0 }; Z.clean(E); E.off = false; E.nod = 1; V.alpha = 0; k.halt(V); V.y = 0; k.play(V, 'stand', 0.2); E.p = Z.self(V.x); E.mask = Z.own(V); if (!P.down) k.play(P, 'slam', 0.3, 1, 4); sfx('curtain', 0.6, 0.6);
    st.behind = null; st.front = function (g, ox, fy) { V.alpha = 0; if (u.y < 0.76) Z.him(S, g, ox, fy, 0); if (u.y > 0) Z.paper(g, Z.sheet(S, V), V.x - ox, fy, 1, { clip: [0, M.round(171 - 74 * u.y), 260, 200] }); };
    yield 0.2; Z.to(E, E.p.map(function (p) { return [V.x + (p[0] - V.x) * 0.2, p[1] * 0.78]; }), 0.45, 'io'); tw(E.mask, 'x', V.x - (V.eyeX || 5), 0.45, 'io'); tw(E.mask, 'y', -(V.eyeY || 50), 0.45, 'io'); tw(u, 'y', 1, 0.55, 'io'); yield 0.6; V.alpha = 1; st.front = null; yield* l0(s, c, res);
  };
  // ================================================================== you are beaten, in any room. First one picture of what killed you: he, as he stood, with the red where it was, his two lies struck out; his blow; and what would have beaten it.
  // Then the hand, short: under nine seconds the first time. After that the picture alone and a shot. A tap ends it at any moment, and the room begins again
  function why(res) {
    var q = res.q, b = res.b || {}, t0 = R.Engine.real, say = q ? q.faith ? { hip: q.he, foot: q.he, sword: q.he } : q.say : b.say, red = q ? q.true : b.true, gun = b.gun, ans = res.real ? W.ANSWER[res.real] : null, K = R.Soot, d = gun ? null : B.doll(say, red === 'sign' ? null : red), mine = res.k, n = 0; 
    return function (g) {
      var t = R.Engine.real - t0, u = W.ease(t / 0.14), x = 6, y = 34 + M.round((1 - u) * 20), i, p, v, z = 1.55, X0 = res.real === 'F' || red === 'foot' ? 80 : 66, Y0 = y + 196, parts = ['hip', 'foot', 'sword']; Z.box(g, INK, x - 3, y - 3, 174, 232); K.paper(g, x, y, 168, 226, 83, { kind: 0 }); if (u < 1) return; t -= 0.14;
      if (gun) { K.sign(g, mine || 'S', 46, y + 60, 88, K.ASH); v = cl((t - 0.2) / 0.12, 0, 1); Z.thread(g, Z.shape(function (w) { return [34 + 112 * w * v, y + 158 - 104 * w * v]; }), 0, 0, 7, t, 0); W.ui.line(g, 'RED DOWN: TOUCH NOTHING', y + 200, K.WHITE); return; }
      g.imageSmoothingEnabled = false; g.drawImage(d.cv, X0 - 44 * z, Y0 - 100 * z, 76 * z, 108 * z);
      parts.forEach(function (e, j) { if (e === red || !d.at[e] || !say || say[e] === res.real) return; v = cl((t - 0.2 - j * 0.1) / 0.08, 0, 1); if (v <= 0) return; if (n <= j) { n = j + 1; sfx('screen_cut', 1.4, 0.4); } p = d.at[e]; for (i = 0; i < 4; i++) { var c = i & 1 ? 1 : -1; Z.thread(g, [[X0 + p[0] * z - 12, Y0 + p[1] * z - 9 * c], [X0 + p[0] * z - 12 + 24 * v, Y0 + p[1] * z - 9 * c + 18 * c * v]], 0, 0, i < 2 ? 8 : 4, t, 0, 0, i < 2 ? PALE : BLACK); } });
      if (t > 0.42) K.sign(g, res.real, 122, y + 16, 46, R.Pal.R7.cloth[3]);      // what it was
      if (t > 0.6) { for (i = 0; i < 9; i++) Z.box(g, INK, 145 - i, y + 88 - i, 1 + i * 2, 1.5); Z.box(g, INK, 143, y + 70, 5, 12); g.save(); g.translate(0, 0); Z.box(g, INK, 114, y + 94, 56, 62); K.sign(g, ans, 120, y + 101, 46, K.WHITE); g.restore(); if (n < 9) { n = 9; sfx('seal', 0.9, 0.6); } }      // what beats it: white on black, as on a button that is held
      if (t > 0.75 && mine && mine !== ans) { K.sign(g, mine, 130, y + 170, 26, K.ASH); Z.thread(g, [[126, y + 198], [160, y + 168]], 0, 0, 3.4, t, 0, 0, BLACK); }
      W.ui.line(g, red === 'sign' ? 'THE RED WAS IN YOUR LIE' : red === 'hip' ? 'HIS HIPS WERE TRUE' : red === 'foot' ? 'HIS FOOT WAS TRUE' : 'HIS SWORD WAS TRUE', y + 206, K.WHITE);
    };
  }
  // runs a scene until it is over or a finger comes down. -> true: it was a finger
  function* until(gen, n0) {
    var v, t0; for (;;) { if (sc.taps > n0) { if (gen.return) gen.return(); return true; } v = gen.next(); if (v.done) return false; if (typeof v.value === 'function') { while (!v.value()) { if (sc.taps > n0) { if (gen.return) gen.return(); return true; } yield 1 / 60; } } else { t0 = S.st.clock; while (S.st.clock - t0 < v.value - 0.004) { if (sc.taps > n0) { if (gen.return) gen.return(); return true; } yield 1 / 60; } } }
  }
  var l1 = LF.lost;
  LF.lost = function* (s, c, res) {
    get(s, c); var seen = R.Save.data.seen, again = seen.lw_lost, n0, tap = false; seen.lw_lost = true; k.ts(1); if (res && (res.q || res.b)) { c.over = why(res); yield 0.35; n0 = c.taps; tap = yield* until((function* () { yield again ? 1.25 : 1.9; })(), n0); c.over = null; } n0 = c.taps;
    if (!tap && !again) { seen.lw_hand = true; k.ts(2.05); tap = yield* until(l1(s, c, res), n0); } else if (!tap) { k.shake(6); try { R.Audio.gunshot(); } catch (e) { sfx('clang', 1.9, 1.1); } P.white = 60; k.play(P, 'gutted', 0.3, 0, 1); yield 0.3; }
    k.ts(1); k.black(1); sfx('candle_out', 0.7); yield 0.12; V.hidden = P.hidden = false; V.alpha = P.alpha = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
