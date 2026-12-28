// SHOW ME MY RIVAL 2.0 - the Hoist: its name, words and options, and its place. An iron frame over a shaft without a bottom, a spoked wheel wider than the picture with the light behind it, and two planks that hang from it, each by one rope.
//
// WHERE THINGS ARE (world units, x to the right, y minus = up, y 0 = where the decks hang at rest)
//   your deck: middle x 143, from 112 to 174.  his: middle 217, from 186 to 248.  12 units of nothing between them (180 is the middle).  You stand at 147, he at 213
//   A rope from above: the wheel's drum (y -182), a KNOT (y -106), then for 40 units the rope is untwisted: THE FIVE STRANDS, side by side; then an iron BAR (y -66, 36 wide), and from its two ends chains to the corners of the deck.
//   The five strands are the health bar of the room and are never behind a body. Climbing: jump to the bar (a tall man reaches it), then up the strands to the knot, then the rope.
// OPTIONS S.o (whose name ends in T is where its partner is going)
//   ropeP, ropeR 5..0   strands that hold. Do not write them: use cut / bind / swap below. hit() makes them right at the blow, turn() at the latest
//   later   1 = hit() leaves the ropes alone in this exchange, because the move cuts, binds or swaps after its blow (turn() still puts right what was forgotten)
//   swapped 0|1         which plank is on which side now (one has a broken rail, the other a plank missing)
//   dropP, dropR        how far each deck hangs below 0 (+ = down). dropPT, dropRT where they go; setting only one of them moves the other the other way (one wheel). pull 1: how fast (3 = violently).  link 0: they move apart from each other
//   wheel, spin         its angle, its own speed in rad a second (0.1 at rest). kick it: o.spin = 5, it runs down by itself      stop 1: it stands still
//   tiltP, tiltR        slope of the deck in units at its end (+ = its right end is lower). It has a slope and a shiver of its own when strands are gone; tiltPT, tiltRT add to it
//   ride    true        a body that stands on a deck goes with it.  off  'p' | 'r' | 'both' | null: not that body (a move that flies or hangs it itself). A hop() or lift() to height 0 lands on the deck wherever it is
//   eye                 how far down the picture has gone.  follow 'p' | 'r' | null: it goes with that deck (also with a falling one).  eyeT: or to this depth.  AN ACTOR'S y IS ALWAYS COUNTED FROM THE PICTURE'S OWN 0: use deck(), rope(), they know the eye
//   speed   0..1        the irons of the frame streak past (comes by itself when the eye moves fast)
//   light   0..1        1 = as at rest, 0 = no light through the wheel.  glare 0..1: the light bursts, falls back by itself
//   deep                how much further down than the decks the light reaches; left out: by itself 78 when a deck is gone or the picture has gone down, so whoever hangs below is seen, black before light
//   rim     1           the ragged light round the two bodies, 0 = none (a scene of its own on black)
//   ground  u           there is a real floor at this height of the room (left out: only the thin line far down)
//   goneP, goneR        that deck has fallen.  quiet 1: the place makes no sounds of its own
// R.Fort.hoist = B, for moves (inside your moves: this file is read after hoist_deeds and hoist_his)
//   B.deck(S, x)            y of the wood under x now, null over the gap and outside            B.top(S, side)  y of the deck's middle
//   B.rope(S, side)         { x, y0: deck, bar, knot, y1: wheel, n: strands left, d: the deck itself }
//   B.cut(S, side, n)       n strands spring open with a whip's crack, the deck drops a little and catches          B.bind(S, side, n)  a cut strand gets a white knot
//   B.swap(S, secs, way)    the wheel turns half round, the planks change sides, ropes and all: one goes up and over, the other down and under (way 1: yours goes over, the default; -1: his). secs 0: at once, nobody sees it. n (ropeP, ropeR) changes at once
//                           While it runs there is no wood under you: both bodies jump and hang in the air by themselves (or say o.off and fly them yourself, they must end at y 0 / deck())
//   B.jolt(S, side, v)      a landing, a tug: the deck dips and swings back (v 1 light, 4 heavy)      B.crash(S, v)  the decks bang together, edge to edge, and part again
//   B.fall(S, side)         the last strand: the deck falls, for good; the rope whips up. Far below, 1.5 s later, a sound          B.home(S)  everything back to its place (start of a scene)
//   B.at(S, side)           x of that deck's middle just now (it moves in a swap)               B.wheelAt(S, a, r)  -> [x, y] of a point on the wheel, a: angle on it, r: 0..112; RIM = 112
//   B.y(S, u)               a height u of the room (0 = decks at rest) as an actor's y              B.poly(g, colour, points)   drawing without soft edges
// Who moves what: the place moves decks, ropes, wheel, light, and bodies that stand. The moves say where to.
(function (R) {
  'use strict';
  if (!R.Grit || !R.Grit.place || !R.Fort) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, h = K.h, fill = K.fill, B = F.hoist = F.hoist || {}, MX = 180, HALF = 37, W2 = 31, HUB = -182, RIM = 112, KNOT = -106, BAR = -66, BW2 = 18, N5 = 5, ST = null, RAW = 0;
  var ORDER = [4, 1, 3, 0, 2];                                        // which strand goes first, second ... The last one is in the middle
  B.RIM = RIM; B.HUB = HUB;
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }
  function home(s) { return s === 'p' ? MX - HALF : MX + HALF; }
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function up(s) { return s === 'p' ? 'P' : 'R'; }

  // ------------------------------------------------------------------ what moves by itself
  var A = null;
  function plank(id) { return { id: id, s: [1, 1, 1, 1, 1], at: [-9, -9, -9, -9, -9], dv: 0, dy: 0, tv: 0, ty: 0, fall: null, sh: 0 }; }      // s: 1 whole, 0 cut, 2 tied together again
  function fresh() { A = { t: -1, age: 0, d: { p: plank(0), r: plank(1) }, sw: null, ev: null, w: { p: null, r: null }, last: { p: 0, r: 0 }, creak: 2, bang: 0, streak: 0, deep: 0 }; }
  fresh();
  function count(d) { var i, n = 0; for (i = 0; i < N5; i++) if (d.s[i]) n++; return n; }
  function say(o) { o.ropeP = count(A.d.p); o.ropeR = count(A.d.r); }
  function loose(d) { var i; for (i = 0; i < N5; i++) if (d.s[ORDER[i]]) { d.s[ORDER[i]] = 0; d.at[ORDER[i]] = A.age; return true; } return false; }
  function tie(d) { var i; for (i = N5 - 1; i >= 0; i--) if (!d.s[ORDER[i]]) { d.s[ORDER[i]] = 2; d.at[ORDER[i]] = A.age; return true; } return false; }
  B.cut = function (S, side, n) {
    var d = A.d[side], o = S.o, k; for (k = 0; k < (n || 1); k++) { if (!loose(d)) break; sfx(o, 'stg_rope', 1.5 - count(d) * 0.13, 0.9); } if (!k) return; say(o); n = count(d);
    d.dv += 34 + 20 * k; d.tv += (d.s[0] + d.s[1] > d.s[3] + d.s[4] ? 1 : -1) * 16 * k; d.sh = 0.7; sfx(o, 'crack', 1.7 - n * 0.16, 0.7); sfx(o, 'yank', 0.7 + (5 - n) * 0.08, 0.6);
  };
  B.bind = function (S, side, n) { var d = A.d[side], k; for (k = 0; k < (n || 1); k++) if (tie(d)) sfx(S.o, 'stg_rope', 0.62, 0.7); say(S.o); };
  B.swap = function (S, secs, way) {
    var o = S.o, d = A.d, t = d.p, a = num(o.dropP, 0); if (A.ev) A.ev.swap = 1; d.p = d.r; d.r = t; o.dropP = num(o.dropR, 0); o.dropR = a; a = o.goneP; o.goneP = o.goneR; o.goneR = a; o.swapped = o.swapped ? 0 : 1; say(o); rest(o); if (!(secs > 0)) { A.sw = null; return; }
    A.sw = { t: 0, d: secs, way: way || 1 }; sfx(o, 'wheel_arm', 0.6, 1); sfx(o, 'whoosh_s', 0.6, 0.6);
  };
  B.jolt = function (S, side, v) { var d = A.d[side]; d.dv += v * 26; d.tv += (h(A.age * 60 | 0, 1, 2) - 0.5) * v * 12; A.d[other(side)].dv -= v * 8; if (v > 1.5) sfx(S.o, 'stg_board', 0.6, 0.5); };
  B.crash = function (S, v) { A.bang = 1; A.bv = v || 1; sfx(S.o, 'stg_board', 0.45, 1); sfx(S.o, 'clang', 0.5, 0.8); };
  B.fall = function (S, side) { var d = A.d[side], o = S.o; while (loose(d)) { /* the last ones too */ } say(o); d.fall = { v: 30, y: 0, t: 0, rang: 0 }; d.tv += 40; o['gone' + up(side)] = 1; sfx(o, 'stg_rope', 1.7, 1); sfx(o, 'whoosh_s', 0.45, 0.7); };
  B.home = function (S) { var o = S.o; o.dropP = o.dropR = o.eye = 0; o.eyeT = null; o.follow = null; o.off = null; A.sw = null; A.d.p.dy = A.d.r.dy = A.d.p.dv = A.d.r.dv = 0; o.pull = 1; o.link = 1; o.tiltPT = o.tiltRT = 0; o.later = 0; rest(o); o.dropP = o.dropPT; o.dropR = o.dropRT; o._p = o.dropPT; o._r = o.dropRT; };
  function rest(o) { var q = cl((o.ropeR - o.ropeP) * 2, -7, 7); o.dropPT = q; o.dropRT = -q; o._p = q; o._r = -q; }      // the worse rope hangs lower
  // where a deck is: middle x, y of the wood there, its slope
  function pos(o, s) {
    var d = A.d[s], e = num(o.eye, 0), x = home(s), y = num(o['drop' + up(s)], 0) + d.dy + (d.fall ? d.fall.y : 0), u, q, b = s === 'p' ? 1 : -1;
    if (A.sw) { u = cl(A.sw.t / A.sw.d, 0, 1); u = u * u * (3 - 2 * u); q = M.sin(u * PI); x = home(other(s)) + (x - home(other(s))) * u; y += (s === 'p' ? 1 : -1) * A.sw.way * (q * (s === 'p' ? A.sw.way > 0 ? 64 : 118 : A.sw.way > 0 ? 118 : 64)); }
    if (A.bang > 0) x += b * 6.5 * M.sin(cl(A.bang, 0, 1) * PI);
    return { x: x, y: y - e, k: num(o['tilt' + up(s)], 0) / W2 };
  }
  B.deck = function (S, x) { var s, q; for (s = 0; s < 2; s++) { q = pos(S.o, s ? 'r' : 'p'); if (M.abs(x - q.x) <= W2 + 0.5 && !(A.d[s ? 'r' : 'p'].fall && A.d[s ? 'r' : 'p'].fall.y > 1400)) return q.y + (x - q.x) * q.k; } return null; };
  B.top = function (S, side) { return pos(S.o, side).y; };
  B.at = function (S, side) { return pos(S.o, side).x; };
  B.y = function (S, u) { return u - num(S.o.eye, 0); };
  B.rope = function (S, side) { var q = pos(S.o, side); return { x: q.x, y0: q.y, bar: q.y + BAR, knot: q.y + KNOT, y1: hub(S.o).y, n: count(A.d[side]), d: A.d[side] }; };
  B.wheelAt = function (S, a, r) { var w = a + num(S.o.wheel, 0), q = hub(S.o); return [MX + M.cos(w) * r * q.k, q.y + M.sin(w) * r * q.k]; };
  B.state = function () { return A; }; B.stage = function () { return ST; };

  var SLOPE = [0, 9, 7.4, 5, 2.4, 0];
  function ease(o, n, to, k) { o[n] = num(o[n], 0) + (to - num(o[n], 0)) * k; }
  function step(o, t) {
    var dt = t - A.t, s, d, k, i, u, a, was; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt;
    if (o.link !== 0) { if (o.dropPT !== o._p && o.dropRT === o._r) o.dropRT = -o.dropPT; else if (o.dropRT !== o._r && o.dropPT === o._p) o.dropPT = -o.dropRT; } o._p = o.dropPT; o._r = o.dropRT;
    k = 1 - M.exp(-dt * 6 * num(o.pull, 1)); was = num(o.dropP, 0); if (!(A.d.p.fall)) ease(o, 'dropP', num(o.dropPT, 0), k); if (!(A.d.r.fall)) ease(o, 'dropR', num(o.dropRT, 0), k); u = o.dropP - was;
    if (!o.stop) { o.wheel = num(o.wheel, 0) + num(o.spin, 0.1) * dt - u / 46; o.spin = num(o.spin, 0.1) + (0.1 * (o.spin < 0 ? -1 : 1) - num(o.spin, 0.1)) * M.min(1, dt * 1.6); }
    if (A.sw) { A.sw.t += dt; o.wheel -= A.sw.way * PI / A.sw.d * dt; if (A.sw.t >= A.sw.d) { A.sw = null; for (s in A.d) { A.d[s].dv += 60; A.d[s].tv += s === 'p' ? 20 : -20; } sfx(o, 'lock', 0.5, 0.9); sfx(o, 'yank', 0.5, 0.8); } }
    if (A.bang > 0) A.bang = M.max(0, A.bang - dt * 1.7); if (o.glare > 0) o.glare = M.max(0, o.glare - dt * 2.4);
    for (i = 0; i < 2; i++) {
      s = i ? 'r' : 'p'; d = A.d[s]; k = count(d); d.dv += (-d.dy * 190 - d.dv * 8) * dt; d.dy += d.dv * dt; if (d.sh > 0) d.sh -= dt;
      a = d.fall ? 0 : (i ? 1 : -1) * SLOPE[k]; a += num(o['tilt' + up(s) + 'T'], 0);      // the fewer strands, the further its outer end hangs down
      d.tv += ((a - d.ty) * 60 - d.tv * 4.4) * dt; d.ty += d.tv * dt; if (d.fall) { d.fall.t += dt; d.fall.v += 420 * dt; if (d.fall.y < 1500) d.fall.y += d.fall.v * dt; d.ty += 0; if (!d.fall.rang && d.fall.t > 1.5) { d.fall.rang = 1; sfx(o, 'bell_far', 0.4, 0.35); sfx(o, 'stone', 0.4, 0.3); } }
      o['tilt' + up(s)] = d.ty + (k <= 2 && !d.fall ? M.sin(A.age * (k === 1 ? 23 : 17) + i) * (k === 1 ? 0.7 : 0.4) : 0) + M.sin(A.age * 1.1 + i * 2) * 0.35;
    }
    was = num(o.eye, 0); a = o.follow ? num(o['drop' + up(o.follow)], 0) + (A.d[o.follow].fall ? A.d[o.follow].fall.y : 0) : num(o.eyeT, 0); ease(o, 'eye', a, 1 - M.exp(-dt * (o.follow ? 9 : 5))); if (M.abs(o.eye) < 0.05 && !a) o.eye = 0;
    u = cl((M.abs(o.eye - was) / dt - 90) / 500, 0, 1); A.streak = M.max(u, num(o.speed, 0)); A.sp = (o.eye - was) / dt;
    A.deep += (num(o.deep, o.goneP || o.goneR || o.eye > 50 ? 78 : 0) - A.deep) * M.min(1, dt * 1.8);
    if ((A.creak -= dt) < 0) { A.creak = 1.4 + 2.6 * h(A.age * 9 | 0, 4, 4); k = M.min(o.ropeP, o.ropeR); sfx(o, k <= 2 ? 'stg_rope' : 'stg_board', 0.5 + 0.2 * h(A.age * 9 | 0, 5, 4), k <= 2 ? 0.28 : 0.14); }
    if (!ST) return; halo(); k = ST.st.behind; if (!k || !k.hoist) { i = behind(k); i.hoist = true; ST.st.behind = i; } ride(ST.P, 'p', o); ride(ST.V, 'r', o);
    if (ST.busy || ST.over) return; ST.st.cam.zf = 1.1; stay(ST.P, MX - HALF - 24, MX - HALF + 25); stay(ST.V, MX + HALF - 25, MX + HALF + 24);
  }
  // Light round them, cut out of whatever is behind: he is thin and black, and so are spokes and ropes. A ragged line of bone along his own outline (yours is thinner). o.rim: how wide, 0 = none
  function halo() {
    var st = ST.st, S0 = ST, e = st.echo; if (e && e.hoist) return;
    st.echo = { hoist: true, update: function (dt) { if (e && e.update) e.update(dt); }, draw: function (g, ox, fy) { if (e && e.draw) e.draw(g, ox, fy); if (ST !== S0 || !R.Scenes.nfight || R.Scenes.nfight.stage !== S0) return; rim(g, ST.P, ox, fy, 0.75); rim(g, ST.V, ox, fy, 1.5); } };
  }
  function rim(g, a, ox, fy, w) {
    var k = num(ST.o.rim, 1) * w, i, s = R.Grit.stain, m = K.HUES[s.k >= 0.6 ? s.hue : 0]; if (k < 0.3 || a.hidden || a.tint || !a.def || !a.def.hd || !R.Art.live7) return;
    for (i = 0; i < 8; i++) R.Art.live7(g, a, a.x - ox + RX[i] * k, fy + a.y + RY[i] * k, ST.st.clock, 1, m[5]);
  }
  var RX = [1, -1, 0, 0, 0.7, -0.7, 0.7, -0.7], RY = [0, 0, 1, -1, 0.7, 0.7, -0.7, -0.7];
  function stay(a, x0, x1) { if (a.mt < a.md) a.mx1 = cl(a.mx1, x0, x1); if (a.x < x0 || a.x > x1) a.x = a.px = cl(a.x, x0, x1); }      // pacing up and down, nobody steps off his plank

  // a body on the wood goes with the wood. y 0 in a move means: on it
  function under(o, x) { var a = pos(o, 'p'), b = pos(o, 'r'), u, ya, yb; ya = a.y + cl(x - a.x, -W2, W2) * a.k; yb = b.y + cl(x - b.x, -W2, W2) * b.k; if (a.x > b.x) return ya; u = cl((x - a.x - W2) / M.max(1, b.x - a.x - 2 * W2), 0, 1); return ya + (yb - ya) * u; }
  // His fallen deck takes him along only for a moment: he always catches your plank, and hangs there (also when the end of a move sets him back to height 0) until the scene of the deeds takes him.
  function ride(a, s, o) {
    var y, L = A.last[s], p, f = s === 'r' && A.d.r.fall; if (f && f.t > 0.4 && a.y > 20) { f.hx = a.x; f.hy = a.y; } if (f && f.t > 0.4 && o.off !== 'both') { if (a.y === 0 && f.hy) { a.y = f.hy; a.x = a.px = f.hx; } A.w[s] = null; A.last[s] = 0; return; }
    if (o.ride === false || o.off === s || o.off === 'both') { A.w[s] = null; A.last[s] = 0; return; }
    if (A.sw) { p = cl(A.sw.t / A.sw.d, 0, 1); y = -30 * M.sin(p * PI) + under(o, home(s)) * (p > 0.9 ? 1 : 0); if (a.yt >= a.yd) a.y = A.last[s] = y; return; }
    y = under(o, a.x);
    if (a.yt < a.yd) { if (a.my1 === 0 && a.y !== A.w[s]) { p = a.yt / a.yd; a.y += y * p; A.w[s] = a.y; } A.last[s] = y; return; }      // in the air: it comes down on the wood, wherever that is by then
    if (a.y === 0 || M.abs(a.y - L) < 0.7) { a.y = y; A.last[s] = y; } A.w[s] = null;
  }

  // ------------------------------------------------------------------ drawing, bare
  function poly(g, c, p) {
    var n = p.length >> 1, a = 1e9, b = -1e9, y, i, j, xs; g.fillStyle = R.Pal.hex[c]; for (i = 0; i < n; i++) { a = M.min(a, p[i * 2 + 1]); b = M.max(b, p[i * 2 + 1]); }
    for (y = M.max(0, M.floor(a)); y <= M.min(700, b); y++) { xs = []; for (i = 0, j = n - 1; i < n; j = i++) if ((p[i * 2 + 1] > y + 0.5) !== (p[j * 2 + 1] > y + 0.5)) xs.push(p[i * 2] + (y + 0.5 - p[i * 2 + 1]) / (p[j * 2 + 1] - p[i * 2 + 1]) * (p[j * 2] - p[i * 2])); xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) { j = M.round(xs[i]); g.fillRect(j, y, M.max(1, M.round(xs[i + 1]) - j), 1); } }
  }
  B.poly = poly;
  var LP = null;
  // The lens shows a place pixel for pixel while the eye goes in (lens7.js): so the place is laid out for the size that is about to be shown
  function scale(p) { var q = R.Lens7.state(), z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1, sx = z > 1 ? num(q.sx, 0) : 0, e = num(p.o.eye, 0); p.Z = z; p.X = function (x) { return (x - RAW - sx) * z; }; p.Y = function (u) { return p.fy + (u - e) * z; }; p.S = function (y) { return p.fy + y * z; }; return p; }
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(a, g, t, cam, op); }; return a; }
  // Where the wheel is on the picture. While they fall it stays up there and grows small
  function hub(o) { var e = num(o.eye, 0), k = 1 / (1 + M.max(0, e - 50) / 330); return { k: k, y: e > 0 ? HUB - 60 * (1 - M.exp(-e / 60)) + (1 - k) * 112 : HUB - e }; }

  // light through the wheel: strokes of a dry brush that all come from the hub. deep: how much is left of it further down
  function lightTone(x, y, v, dusk) {
    var X = x - SW / 2, Y = y - SUP, f = K.fl(x + v * 23, y + v * 5), s = K.st(x + v * 19, y + v * 31), b = K.big(x, y, 34), n = K.big(x * 3, y + v * 3, 13), t, u, a = M.abs(X) / 86;
    t = 5.2 - M.max(0, Y - 2 + (n - 0.5) * 40) / 17 - M.max(0, a - 0.8) * 7 - (b > 0.62 ? 0.8 : 0); if (dusk) t = t * 0.62 - 0.2;
    u = dusk ? 0 : K.cl((86 - M.abs(X)) / 14) * K.cl(M.min(Y + 118, 26 - Y) / 22); if (u > 0) { t = t * (1 - u) + 5 * u; f = 0.5 + (f - 0.5) * (1 - 0.6 * u); if (s > 0.88 || s > 0.05 && s < 0.16) s = u > 0.5 ? 0.5 : s; }      // calm behind the bodies
    t += s > 0.88 ? 1 : s < 0.16 ? -1 : 0; t += (f - 0.5) * 0.7; return cl(M.round(t), 0, dusk ? 3 : 6);
  }
  var SW = 260, SUP = 370, SHH = 520;
  // one stroke of ink from a to b, w thick: torn at both sides, and now and then a dry line of light in it
  function bar(g, m, x0, y0, x1, y1, w, seed, v, c, lit) {
    var dx = x1 - x0, dy = y1 - y0, st = M.abs(dy) >= M.abs(dx), n = M.ceil(st ? M.abs(dy) : M.abs(dx)), i, u, x, y, q, e, L = M.sqrt(dx * dx + dy * dy) || 1; if (n > 900 || n < 1) return; q = w * L / (st ? M.abs(dy) : M.abs(dx)); c = c === undefined ? 0 : c;
    for (i = 0; i <= n; i++) {
      u = i / n; x = x0 + dx * u; y = y0 + dy * u; if (x < -14 || x > 194 || y < -8 || y > 700) continue; e = (h(i >> 1, seed, 11 + v) - 0.4) * (w > 5 ? 2.2 : 0.8);
      if (st) { fill(g, m[c], x - q / 2 - e, y, q + e + (h(i, seed, 14 + v) > 0.7 ? 1 : 0), 1); if (lit && h(i >> 2, seed, 17 + v) > 0.4) fill(g, m[lit], x - q / 2 - e * 0.4 + 1, y, 1, 1); if (lit && w > 6 && h(i >> 3, seed, 21) > 0.7 && h(i, seed, 24 + v) > 0.3) fill(g, m[2], x + q * (h(i >> 3, seed, 22) - 0.4) * 0.7, y, 1 + (i >> 4 & 1), 1); }
      else { fill(g, m[c], x, y - q / 2 - e, 1, q + e); if (lit && h(i >> 2, seed, 17 + v) > 0.35) fill(g, m[lit], x, y - q / 2 - e * 0.4 + 1, 1, 1); if (lit && w > 6 && h(i >> 3, seed, 21) > 0.7) fill(g, m[2], x, y + q * (h(i >> 3, seed, 22) - 0.4) * 0.7, 1, 1); }
    }
  }
  var place = R.Grit.place({
    id: 'hoist', bounds: [0, 360], flakes: 16, wind: 0.06,
    rush: function (p) { var m = p.m; return [m[0], m[0], m[3], m[5], m[2], m[0]]; },
    build: function () { return { lit: K.sheets(SW, SHH, function (x, y, v) { return lightTone(x, y, v, false); }), dusk: K.sheets(SW, SHH, function (x, y, v) { return lightTone(x, y, v, true); }) }; },
    back: function (p) { LP = scale(p); step(p.o, p.t); paint(p); keepRow(p); },
    floor: function () { /* there is none */ }, front: function (p) { streaks(scale(p), true); }
  });

  function paint(p) {
    var g = p.g, m = p.m, o = p.o, v = p.v, W = p.W = hub(o), fy = p.fy, Z = p.Z, cx = p.cxx = p.X(MX), hy = p.hy = fy + W.y * Z, i; p.R = RIM * W.k * Z;
    fill(g, m[0], 0, 0, 180, 700); light(p); farFloor(p); frame(p, false); wheel(p); frame(p, true); streaks(p, false);
    for (i = 0; i < 2; i++) ropes(p, i ? 'r' : 'p'); for (i = 0; i < 2; i++) deck(p, i ? 'r' : 'p'); dust(p);
  }
  // the light, and in it the shadows of the spokes, that fall outward and sweep over everything
  function light(p) {
    var g = p.g, o = p.o, q = p.q, e = num(o.eye, 0), x = M.round(p.cxx - SW / 2), y0 = M.round(p.fy - SUP - (e > 0 ? M.min(60, e * 0.2) : M.max(-120, e) * 0.5) * p.Z + A.deep * p.Z), lit = q.lit[p.v].get(p.hue), dusk = q.dusk[p.v].get(p.hue), y, i, a, s, c, w, xa, xb, dy, L = cl(num(o.light, 1), 0, 1) * (0.55 + 0.45 * p.W.k), gl = num(o.glare, 0), n = NS;
    g.drawImage(L < 0.03 ? dusk : lit, x, y0); if (L < 0.03) return; if (gl > 0.6) { fill(g, p.m[6], 0, 0, 180, p.fy + 8); return; }
    for (y = M.max(0, y0 - y0 % 3); y < M.min(y0 + SHH, 700); y += 3) {
      dy = y - p.hy; if (M.abs(dy) < 4) continue;
      for (i = 0; i < n; i++) {
        a = num(o.wheel, 0) + i * 2 * PI / n; s = M.sin(a); if (s * dy <= 0) continue; if (M.abs(s) < 0.09) continue; c = M.cos(a) / s; w = (3 + M.abs(dy) * (0.052 + (1 - L) * 0.36)) / M.abs(s) * (1 - gl); xa = p.cxx + dy * c - w; xb = xa + 2 * w; if (xb < 0 || xa > 180) continue;
        xa = M.max(0, M.round(xa + (h(y, i, 31 + p.v) - 0.5) * 5)); xb = M.min(180, M.round(xb + (h(y, i, 34 + p.v) - 0.5) * 5)); xa = M.max(xa, x); xb = M.min(xb, x + SW); if (xb > xa) g.drawImage(dusk, xa - x, y - y0, xb - xa, 3, xa, y, xb - xa, 3);
      }
    }
  }
  var NS = 9;
  function wheel(p) {
    var g = p.g, m = p.m, o = p.o, v = p.v, Z = p.Z, k = p.W.k, cx = p.cxx, hy = p.hy, Ro = p.R, w = num(o.wheel, 0), i, a, c, s, y, d, x1, x0, Ri = Ro - 13 * Z * k, t, j, n;
    if (hy + Ro < -10) return;
    for (i = 0; i < NS; i++) { a = w + i * 2 * PI / NS; c = M.cos(a); s = M.sin(a); bar(g, m, cx + c * 10, hy + s * 10, cx + c * (Ri + 3), hy + s * (Ri + 3), 9.5 * Z * k, i + 3, v, 0, s > 0 ? 3 : 4); }
    n = 44; for (i = 0; i < n; i++) { a = w + (i + 0.5) * 2 * PI / n; c = M.cos(a); s = M.sin(a); x0 = cx + c * Ro; y = hy + s * Ro; if (x0 < -12 || x0 > 192 || y < -12 || y > 330) continue; t = 4.2 * Z * k; d = 7.5 * Z * k; poly(g, m[0], [x0 - s * t, y + c * t, x0 + c * d - s * t * 0.6, y + s * d + c * t * 0.6, x0 + c * d + s * t * 0.6, y + s * d - c * t * 0.6, x0 + s * t, y - c * t]); }      // teeth
    for (y = M.max(0, M.floor(hy - Ro)); y <= hy + Ro && y < 700; y++) {          // the rim
      d = y - hy; x1 = M.sqrt(M.max(0, Ro * Ro - d * d)); x0 = Ri * Ri - d * d; x0 = x0 > 0 ? M.sqrt(x0) : 0; j = (h(y >> 1, 5, 41 + v) - 0.5) * 2.4; if (!x0) { fill(g, m[0], cx - x1, y, 2 * x1, 1); continue; } fill(g, m[0], cx - x1 + j, y, x1 - x0, 1); fill(g, m[0], cx + x0, y, x1 - x0 + j, 1);
    }
    for (i = 0; i < 120; i++) { a = w + i * 2 * PI / 120; if (h(i, 6, 44) < 0.3) continue; c = M.cos(a); s = M.sin(a); t = Ro - (h(i, 7, 44) > 0.5 ? 2.5 : 11) * Z * k; x0 = cx + c * t; y = hy + s * t; if (x0 < -4 || x0 > 184 || y < 0) continue; if (h(i, v, 45) > 0.2) fill(g, m[h(i, 8, 44) > 0.6 ? 4 : 2], x0, y, 1 + M.abs(s) * 4 * h(i, 9, 44), 1 + M.abs(c) * 4 * h(i, 9, 44)); }      // scratches on it, that go round with it
    for (i = 0; i < NS * 2; i++) { a = w + (i + 0.5) * PI / NS; t = Ro - 6.5 * Z * k; x0 = cx + M.cos(a) * t; y = hy + M.sin(a) * t; fill(g, m[5], x0 - 1, y - 1, 2, 2); fill(g, m[2], x0, y + 1, 2, 1); }      // bolts
    disc(g, m[0], cx, hy, 40 * Z * k, v); for (i = 0; i < 70; i++) { a = i / 70 * 2 * PI; t = (i & 1 ? 37.5 : 33) * Z * k; if (h(i, v, 46) > 0.35) fill(g, m[i & 1 ? 4 : 2], cx + M.cos(a) * t, hy + M.sin(a) * t, 2, 1); }
    disc(g, m[3], cx, hy, 12 * Z * k, v); disc(g, m[0], cx, hy, 9 * Z * k, v); for (i = 0; i < 6; i++) { a = w + i * PI / 3; fill(g, m[5], cx + M.cos(a) * 24 * Z * k - 1, hy + M.sin(a) * 24 * Z * k - 1, 3, 2); }
  }
  function disc(g, c, x, y, r, v) { var j, w; for (j = -M.floor(r); j <= r; j++) { if (y + j < 0 || y + j > 700) continue; w = M.sqrt(r * r - j * j) + (h(j >> 1, r | 0, 47 + v) - 0.5) * 1.6; fill(g, c, x - w, y + j, 2 * w, 1); } }
  // the iron frame: two posts, cross irons, struts. It is what you see rushing by when a deck falls
  function frame(p, near) {
    var g = p.g, m = p.m, Z = p.Z, v = p.v, e = num(p.o.eye, 0), xl = p.X(MX - 87), xr = p.X(MX + 87), i, y, k, u, PER = 146, y0 = -128, a = M.floor((e - p.fy / Z - y0) / PER), x;
    for (k = a; k < a + 6; k++) {
      y = p.Y(y0 + k * PER); if (y > 420) break;
      if (!near) { bar(g, m, xl, y, xr, y, 5 * Z, 20 + (k & 3), v, 0, y > p.fy + 40 ? 2 : 3); bar(g, m, xl, y + 34 * Z, xl + 34 * Z, y, 4 * Z, 26, v, 0, 2); bar(g, m, xr, y + 34 * Z, xr - 34 * Z, y, 4 * Z, 27, v, 0, 2); for (i = 1; i < 6; i++) fill(g, m[4], xl + (xr - xl) * i / 6, y - 1, 2, 2); }
      else for (i = 0; i < 2; i++) { x = i ? xr : xl; u = i ? 1 : -1; fill(g, m[0], x - 9 * Z, y - 8 * Z, 18 * Z, 17 * Z); fill(g, m[4], x - 6 * Z, y - 5 * Z, 2, 2); fill(g, m[4], x + 4 * Z, y - 5 * Z, 2, 2); fill(g, m[3], x - 6 * Z, y + 5 * Z, 2, 2); fill(g, m[3], x + 4 * Z, y + 5 * Z, 2, 2); bar(g, m, x, y, x + u * 60, y + 70 * Z, 5 * Z, 30 + i, v, 0, 2); bar(g, m, x, y + PER * Z, x + u * 60, y + 76 * Z, 5 * Z, 32 + i, v, 0, 0); }
    }
    if (near) for (i = 0; i < 2; i++) { x = i ? xr : xl; if (x < -14 || x > 194) continue; for (y = -(M.round(e * Z) % 8); y < 420; y++) { u = M.round(y + e * Z) >> 1; k = h(u, i, 51 + v) * 2.4; fill(g, m[0], x - 6 * Z - k, y, 12 * Z + k * 1.4, 1); if (h(u >> 2, i, 54) > 0.34 && h(u, i, 55 + v) > 0.14) fill(g, m[y < p.fy + 30 ? (i ? 5 : 4) : 2], i ? x - 6 * Z + 1 : x + 6 * Z - 2, y, 1, 1); if (h(u >> 3, i, 57) > 0.62) fill(g, m[y < p.fy + 30 ? 3 : 1], x - 2 * Z + h(u >> 3, i, 58) * 5, y, 1, 1); } }
  }
  // far down one thin line of a floor
  function farFloor(p) {
    var g = p.g, m = p.m, y, i, w; if (!p.o.ground) { thinFloor(p); return; } y = p.Y(p.o.ground); if (y > 400) return;      // a real one: pale, worn, black under it
    for (i = 0; i < 90; i++) { w = K.cl(1.25 - M.abs(i - 45) / 42) * 9; fill(g, m[0], i * 2, y - 1, 2, 90); fill(g, m[M.abs(i - 45) < 34 ? 6 : 4], i * 2, y + h(i, p.v, 63) * 1.6, 2, 1 + w * (0.45 + 0.55 * h(i >> 1, 5, 63))); if (h(i, p.v, 64) > 0.6) fill(g, m[3], i * 2, y + 6 + h(i, 6, 63) * 16, 5, 1); if (h(i, 7, 63) > 0.7) fill(g, m[0], i * 2, y + 2, 4, 1); }
  }
  function thinFloor(p) { var g = p.g, m = p.m, y = p.fy + (76 + A.deep * 0.8 - M.min(26, num(p.o.eye, 0) * 0.03)) * p.Z, i, x = p.cxx; for (i = -27; i < 27; i++) { if (h(i, p.v, 61) < 0.12) continue; fill(g, m[M.abs(i) < 17 ? 5 : 3], x + i * 2, y + (h(i, 2, 61) > 0.8 ? 1 : 0), 2, 1); if (M.abs(i) < 20 && h(i, p.v, 62) > 0.6) fill(g, m[2], x + i * 2, y + 2, 3, 1); } }
  function streaks(p, front) {
    var s = A.streak, g = p.g, m = p.m, i, x, y, l, n; if (!(s > 0.05)) return; n = front ? 7 : 24; for (i = 0; i < n * M.min(1, s * 2); i++) { x = h(i, front ? 2 : 1, 63) * 180; l = (16 + 90 * h(i, 3, 63)) * s * (front ? 1.6 : 1); y = K.md(h(i, 4, 63) * 460 - num(p.o.eye, 0) * (front ? 1.9 : 1.25) - (num(p.o.speed, 0) ? p.t * 700 * p.o.speed : 0), 460) - 60; fill(g, m[front ? 0 : i % 3 ? 6 : 0], x, y, front ? 2 : 1, l); if (i % 4 === 0) fill(g, m[front ? 0 : 5], x + 1, y + l * 0.2, 1, l * 0.5); }
  }
  // two strands of iron grey and bone, laid round each other: ink outside, light in the twist
  function cord(g, m, x0, y0, x1, y1, wide, v, amp, t) {
    var n = M.round(y1 - y0), i, x, j; if (n < 1 || n > 1500) return; for (i = M.max(0, -M.round(y0)); i < n; i++) { if (y0 + i > 420) break; x = M.round(x0 + (x1 - x0) * i / n + (amp ? M.sin(i * 0.09 + t * 60) * amp : 0)); j = K.md(i + v, 7); fill(g, m[0], x - (wide >> 1) - 1, y0 + i, wide + 2, 1); if (j < 5) fill(g, m[j === 2 ? 6 : j < 4 ? 5 : 3], x - (wide >> 1) + (j >> 1), y0 + i, M.max(1, wide - 2), 1); }
  }
  function ropes(p, s) {
    var g = p.g, m = p.m, o = p.o, Z = p.Z, v = p.v, q = pos(o, s), d = A.d[s], n = count(d), i, j, x, y, bk = q.k * 0.55, by = p.S(q.y + BAR), ky = p.S(q.y + KNOT), bx = p.X(q.x), kx = bx + q.k * 26 * Z * (d.fall ? 0 : 1), tx = p.cxx + cl(q.x - MX, -HALF, HALF) * p.W.k * Z, u, c, w, age, l, a, sh = d.sh > 0 ? d.sh * 2.2 * M.sin(A.age * 70) : n <= 2 && !d.fall ? M.sin(A.age * 41) * 0.5 : 0, top = p.hy, fl = d.fall, st;
    if (fl) { l = M.min(1, fl.t * 2.2); cord(g, m, tx, top, tx + M.sin(fl.t * 5) * 16 * M.exp(-fl.t), (ky - fl.y * Z) - l * 40 * Z, 3, 0, 0, 0); y = (ky - fl.y * Z) - l * 40 * Z; for (i = -2; i < 3; i++) rag(g, m, tx + M.sin(fl.t * 5) * 16 * M.exp(-fl.t) + i * 2, y, i * 2.2, 13, fl.t, i); }
    else cord(g, m, tx, top, kx + sh, ky, 3, 0, n === 1 ? 0.6 : 0, A.age);
    if (!fl) { fill(g, m[0], kx - 5 * Z, ky - 4 * Z, 10 * Z, 7 * Z); fill(g, m[5], kx - 3.6 * Z, ky - 2.6 * Z, 7 * Z, 1); fill(g, m[4], kx - 3.6 * Z, ky, 7 * Z, 1); fill(g, m[6], kx - 2 * Z, ky - 1, 3 * Z, 1); }      // the knot
    w = by - ky; for (i = 0; i < N5; i++) {
      st = d.s[i]; age = A.age - d.at[i]; a = i - 2; x = bx + a * GAP * Z; c = by + a * GAP * Z * bk;
      if (st) {
        for (j = 0; j <= w; j++) { u = j / w; y = ky + j + (c - by) * u; u = M.min(1, u * 1.12); l = M.round(kx + a * 1.4 * Z + (x - kx - a * 1.4 * Z) * u + sh * (1 - j / w) + (n === 1 ? M.sin(j * 0.5 + A.age * 95) * 0.8 : 0)); fill(g, m[0], l - 2, y, 4 + (Z > 1.2 ? 1 : 0), 1); }
        for (j = 0; j <= w; j++) { u = j / w; y = ky + j + (c - by) * u; u = M.min(1, u * 1.12); l = M.round(kx + a * 1.4 * Z + (x - kx - a * 1.4 * Z) * u + sh * (1 - j / w) + (n === 1 ? M.sin(j * 0.5 + A.age * 95) * 0.8 : 0)); u = K.md(j + i * 2, 6); if (u < 5) fill(g, m[u === 1 ? 5 : 6], l - 1 + (u > 2 ? 1 : 0), y, 2, 1); }
        if (st === 2) { y = ky + w * (0.55 + 0.1 * (i & 1)); l = M.round(kx + (x - kx) * 0.93); u = age < 0.3 ? 1.5 : 1; fill(g, m[0], l - 4 * u, y - 3 * u, 8 * u, 6 * u); fill(g, m[6], l - 3 * u, y - u, 6 * u, 2 * u); fill(g, m[6], l - u, y - 2 * u, 2 * u, 4 * u); fill(g, m[0], l - 5, y + 3, 2, 4); fill(g, m[6], l + 2, y + 3, 2, 5); fill(g, m[6], l - 5, y + 2, 2, 4); }      // tied together again
      } else { rag(g, m, x, c, -a * 1.6 - (a ? 0 : 2), -9 * Z, age, i); if (!fl) rag(g, m, kx + a * 1.6 * Z, ky + 2, a * 2.6 + (a ? 0 : 3), 13 * Z, age, i + 5); }
    }
    // the bar, and the chains from its ends to the corners of the deck
    bar(g, m, bx - BW2 * Z, by - BW2 * Z * bk, bx + BW2 * Z, by + BW2 * Z * bk, 5 * Z, 41, v, 0, 4); for (i = -1; i < 2; i += 2) { fill(g, m[0], bx + i * BW2 * Z - 3 * Z, by + i * BW2 * Z * bk - 3 * Z, 6 * Z, 7 * Z); fill(g, m[5], bx + i * BW2 * Z - 1, by + i * BW2 * Z * bk - 1, 2, 2); chain(g, m, bx + i * BW2 * Z, by + i * BW2 * Z * bk + 3 * Z, p.X(q.x + i * (W2 - 3)), p.S(q.y + i * (W2 - 3) * q.k), Z); }
  }
  var GAP = 6.4;
  // the end of a strand that has sprung open: it flies back, curls, and stays like that. len > 0 hangs down, < 0 stands up
  function rag(g, m, x, y, lean, len, age, seed) {
    var i, n = 15, a, k = age < 0.5 ? M.sin(age * 26) * (0.5 - age) * 5 : 0, s = len < 0 ? -1 : 1, dir = lean < 0 ? -1 : 1, px = x, py = y, l = M.abs(len) * 2 / n, q = M.sin(A.age * 2.1 + seed) * 0.12, Q = []; for (i = 0; i < n; i++) { a = (i / n) * (i / n) * 4.4 * (1 + 0.3 * h(seed, 1, 66)) + 0.12 * M.abs(lean) + k * i / n + q * i / n; px += M.sin(a) * dir * l; py += M.cos(a) * s * l; Q.push(px, py); }
    for (i = 0; i < n; i++) fill(g, m[0], Q[i * 2] - 1, Q[i * 2 + 1] - 1, i < 9 ? 4 : 3, 3); for (i = 0; i < n; i++) fill(g, m[i & 1 ? 4 : 2], Q[i * 2], Q[i * 2 + 1], i < 9 ? 2 : 1, 1); fill(g, m[0], Q[16] + dir * 2, Q[17], 3, 1); fill(g, m[4], Q[12] + dir * 2, Q[13] + s, 3, 1); fill(g, m[0], Q[20] - dir * 3, Q[21] + s, 3, 1);
  }
  function chain(g, m, x0, y0, x1, y1, Z) { var L = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = M.max(1, M.round(L / (5 * Z))), i, x, y; for (i = 0; i < n; i++) { x = x0 + (x1 - x0) * (i + 0.5) / n; y = y0 + (y1 - y0) * (i + 0.5) / n; if (i & 1) fill(g, m[0], x - 1, y - 3 * Z, 2, 6 * Z); else { fill(g, m[0], x - 2, y - 3 * Z, 4, 6 * Z); fill(g, m[4], x - 0.5, y - 1, 1, 2 * Z); } } }
  // the plank deck: thick boards, light on their edge, irons at the corners, what is left of a rail at the outer end
  function deck(p, s) {
    var g = p.g, m = p.m, Z = p.Z, v = p.v, q = pos(p.o, s), d = A.d[s], id = d.id, n = M.round(W2 * Z), i, x, y, u, b, out = s === 'p' ? -1 : 1, X = p.X(q.x), Y = p.S(q.y), k = q.k, bd, e, a, c, feet; if (Y > 520 || Y < -60) return; a = s === 'p' ? ST && ST.P : ST && ST.V;
    for (i = -n; i <= n; i++) {
      u = i / Z; x = X + i; y = Y + i * k; b = M.floor((u * out + 40 + id * 3) / 12.4); bd = K.md(u * out + 40 + id * 3, 12.4); if (id && b === 2 && bd > 2.5) { fill(g, m[0], x, y + 5 * Z, 1, 3 * Z); if (h(i, v, 71) > 0.5) fill(g, m[3], x, y + 5 * Z, 1, 1); continue; }      // one board is gone: under it the beam
      e = h(b, id, 72) * 1.6 + (h(i, b, 73) > 0.8 ? 1 : 0); fill(g, m[0], x, y, 1, (8 + e) * Z); if (bd < 1) continue;
      feet = a && !a.hidden && M.abs(a.y - q.y) < 2.5 && M.abs(q.x + u - a.x) < 8; fill(g, m[feet ? 3 : h(i >> 1, id, 74 + v) > 0.08 ? 6 : 4], x, y, 1, feet ? 1 : 2); if (!feet && h(i >> 2, b, 75) > 0.55) fill(g, m[4], x, y + 2, 1, 1); if (h(i >> 2, b, 77) > 0.62) fill(g, m[3], x, y + 4 * Z + h(b, 3, 77) * 3, 1, 1);
    }
    for (c = -1; c < 2; c += 2) { x = X + c * n; y = Y + c * n * k; fill(g, m[0], x - (c < 0 ? 2 : 3 * Z), y - 3 * Z, 3 * Z + 2, 14 * Z); fill(g, m[5], x - (c < 0 ? 0 : 2), y - 1, 2, 2); fill(g, m[4], x - (c < 0 ? 0 : 2), y + 6 * Z, 2, 2); }
    for (c = -1; c < 2; c++) { x = X + c * n * 0.62; y = Y + c * n * 0.62 * k + 8 * Z; fill(g, m[0], x - 3 * Z, y, 6 * Z, 4 * Z); fill(g, m[3], x - 1, y + 2 * Z, 2, 1); }
    for (i = 0; i < 26 * Z; i++) { u = M.sin(A.age * 1.3 + id * 2 + i * 0.03) * i * 0.1; x = X + (id ? -0.3 : 0.4) * n + u; y = Y + 10 * Z + i; fill(g, m[0], x - 1, y, 3, 1); if ((i + v) % 5 < 3) fill(g, m[y > p.fy + 30 ? 3 : 4], x, y, 1, 1); }      // an end of rope hangs under it
    x = X + out * (n - 2 * Z); y = Y + out * n * k; if (id) { bar(g, m, x, y, x + out * 5 * Z, y - 17 * Z, 4 * Z, 81, v, 0, 5); bar(g, m, x - out * 13 * Z, y, x - out * 14 * Z, y - 8 * Z, 3.4 * Z, 82, v, 0, 4); }
    else { bar(g, m, x, y, x, y - 19 * Z, 4 * Z, 83, v, 0, 5); bar(g, m, x, y - 16 * Z, x - out * 15 * Z, y - 9 * Z, 3.4 * Z, 84, v, 0, 4); fill(g, m[0], x - out * 17 * Z, y - 9 * Z, 4, 2); }
  }
  function dust(p) { var i, u, d, s, q; for (s in A.d) { d = A.d[s]; if (!(d.sh > 0.05)) continue; q = pos(p.o, s); for (i = 0; i < 12; i++) { u = (0.7 - d.sh) * (1 + h(i, 3, 91)); fill(p.g, p.m[i & 1 ? 5 : 0], p.X(q.x + (h(i, d.sh * 0 + 1, 92) - 0.5) * 56), p.S(q.y + 10 + u * u * 130 * h(i, 2, 92) + u * 12), 1 + (i % 3 === 0 ? 1 : 0), 1 + (i & 1)); } } }

  // the bodies' own shadows (and old blood) lie at the height of a floor that is not here: those rows of the place are kept, and laid over them again
  var ROW = null, RG = null;
  function keepRow(p) { var c = p.g.canvas, k = c.width / 180; if (!ROW) { ROW = document.createElement('canvas'); RG = ROW.getContext('2d'); } if (ROW.width !== c.width || ROW.height !== 18 * k) { ROW.width = c.width; ROW.height = 18 * k; } RG.clearRect(0, 0, ROW.width, ROW.height); RG.drawImage(c, 0, (p.fy - 2) * k, c.width, 18 * k, 0, 0, c.width, 18 * k); ROW.fy = p.fy; ROW.g = p.g; }
  function behind(next) { return function (g, ox, fy, hh) { if (ROW && ROW.g === g && ROW.fy === fy && !(R.Grit.rush.k > 0)) { g.imageSmoothingEnabled = false; g.drawImage(ROW, 0, 0, ROW.width, ROW.height, 0, fy - 2, 180, 18); } if (next) next(g, ox, fy, hh); }; }

  // ------------------------------------------------------------------ the room
  F.room('hoist', { phrases: false, name: 'THE HOIST', arena: arena, who: R.Rig7.BODY.hoist ? 'hoist' : 'r1', near: 66, far: 72, walk: 'ho_sidle', span: [180, 180], mid: 180, music: 'room_draught',
    options: function () { return { ropeP: 5, ropeR: 5, later: 0, swapped: 0, dropP: 0, dropR: 0, dropPT: 0, dropRT: 0, pull: 1, link: 1, wheel: 0.3, spin: 0.1, stop: 0, tiltP: 0, tiltR: 0, tiltPT: 0, tiltRT: 0, ride: true, off: null, eye: 0, eyeT: null, follow: null, speed: 0, light: 1, glare: 0, goneP: 0, goneR: 0, quiet: 0 }; },
    text: {
      says: '"DO NOT LOOK DOWN FOR ME."',
      break: { act: 'YOU LIFT HIS HOOK OFF THE WOOD.', after: ['THE PLANK IS LIGHTER.', 'YOU LISTEN. NOTHING LANDS.'] },
      letup: { act: 'YOU SIT DOWN AT THE OTHER END.', after: ['YOU ARE EQUALLY HEAVY.', 'IT CARRIES YOU BOTH.'] },
      betray: { act: 'YOU GIVE HIM A ROPE TO HOLD.', after: ['HE LET GO OF THE WOOD FOR IT.', 'IT WAS TIED TO NOTHING.'] } } });
  function right(S, F0) {                                             // the ropes as the rule has them; what a move has done already is not done again
    var o = S.o, s, n; if (A.ev && A.ev.want && !A.ev.swap) B.swap(S, 0.6);
    for (s in A.d) { n = count(A.d[s]) - F0.rope[s]; if (n > 0) { if (F0.rope[s] <= 0 && !A.d[s].fall) B.fall(S, s); else B.cut(S, s, n); } else if (n < 0) B.bind(S, s, -n); } if (!o.goneP && !o.goneR) rest(o);
  }
  F.on('hoist', {
    floors: function (L, HH) { return [L.y - 24, M.min(HH - 60, M.round(HH * 0.64))]; },
    start: function (S, F0) { var o = S.o, s, i; fresh(); ST = S; for (s in A.d) for (i = F0.rope ? F0.rope[s] : 5; i < 5; i++) { loose(A.d[s]); } for (s in A.d) for (i = 0; i < 5; i++) A.d[s].at[i] = -9; say(o); B.home(S); if (S.st) R.NightSets.place(S, S.mid, 33); },
    before: function (S, F0, r) { S.o.later = 0; A.ev = { want: r.ev.indexOf('swap') >= 0, swap: 0 }; },
    hit: function (S, F0) { if (!S.o.later) right(S, F0); },
    turn: function (S, F0) { var o = S.o; right(S, F0); A.ev = null; o.later = 0; o.off = null; o.ride = true; o.follow = null; o.eyeT = null; o.pull = 1; o.link = 1; o.speed = 0; o.stop = 0; o.tiltPT = o.tiltRT = 0; o.light = 1; rest(o); }
  });
  // the upper row: the two ropes on one wheel. A strand that holds is a line from top to bottom, a cut one is two stumps
  R.NightRooms.add('hoist', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, D = R.D, i, k, n, x, c, t = R.Engine.real, low; R.NightRooms.row(g, F0, y, sc, U);
    D.rect(g, 88, y, 7, 1, S.ASH); D.rect(g, 86, y + 1, 11, 5, S.ASH); D.rect(g, 88, y + 6, 7, 1, S.ASH); D.rect(g, 90, y + 1, 3, 5, S.DEEP); D.rect(g, 91, y + 3, 1, 1, S.WHITE);
    for (k = 0; k < 2; k++) { n = k ? F0.rope.r : F0.rope.p; if (F0.over && ST && ST.o.goneR && k) n = 0; c = k ? S.ASH : S.WHITE; low = n <= 2 && (t * 5 | 0) & 1; D.rect(g, k ? 98 : 63, y + 12, 22, 2, c); for (i = 0; i < 5; i++) { x = (k ? 99 : 64) + i * 4 + 1; if ((k ? i : 4 - i) < n) D.rect(g, x + (low ? 1 : 0), y + 1, 2, 11, c); else { D.rect(g, x, y + 1, 2, 2, S.DUST); D.rect(g, x, y + 10, 2, 2, S.DUST); } } }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
