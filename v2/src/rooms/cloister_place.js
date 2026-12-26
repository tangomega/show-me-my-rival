// SHOW ME MY RIVAL 2.0 - the Cloister: its name, words and options, its place and its kit. A low walk of round arches on short double columns, black; outside a garden in the rain; along the walk seven iron candle stands.
// The row of the rule IS the row in the picture: yours burn as fire, broad and leaning; his burn white, thin and straight, a black thread over them; an empty stand is a spike.
//
// OPTIONS (S.o), names fixed:
//   row 'prrp'   as the rule has it, left to right (what is shown; B.commit takes it over)      first 0..6  the stand of row[0]      who ['', 'p', 'r' for each stand]      lit [7]  how big each flame burns 0..1 (a little over 1: it flares)
//   lean -1..1   all flames (each one also bends by itself after every body that passes)         gust 0..1  rain comes in between the arches      rain 0..1  how hard it falls, 0 = it has stopped      wet 0..1  the floor
//   dim 0..1     only the flames are light       smoke [7]  a black thread over a wick that went out 1..0 (dies away by itself)      down [7]  a stand lies on the floor 0..1
//   sill 0..1    the wall under the arch at x = B.SILL is broken out      step 0..1  the same place is a neat step out into the garden instead (0.5 and more)
//   over 1|0     the row stands before the bodies (1) or behind them (0)       blaze 0..1  the whole walk is lit: the columns are carved (B.blaze)      quiet 1  the place makes no sound of its own      hold 1  the row is not touched by hit / commit (kneel, lost, deeds)
// KIT  R.CloisterKit = B
//   B.X [7]      world x of the stands, 26 apart, B.X[3] = 180 is the middle      B.H = 26  height of a wick over the floor (world y = -26)      B.SILL = 224  the arch that can break, B.ARCH = [136, 224] the two arches in the picture, B.TOP = 20 height of the sill
//   B.next(S)    what this exchange does, ready before the move begins: { stand, side, turned: [stands], shift, dir -1 left | 1 right | 0 on the spot, x: world x of stand, old: who burned there before }. Never null (a blow without a candle: turned [], none: true)
//                A row that would leave the seven stands has already hopped one along (shift, a gust), so stand and turned are where things end
//   B.light(S, stand, side, { quiet, cold })   one flame lit or turned, with sound      B.snuff(S, stand, quiet)  out, with a thread of smoke (who stays, so B.light can bring it back)      B.clear(S)  a gust takes them all and the row is empty (end of the entrance)
//   B.sweep(S, dir, sec)   the turned ones fall over to the winner one after another, in the direction of the blow (dir undefined: next.dir)       B.all(S, sec)  the simple whole: sweep, then the new one
//   B.gust(S, v, sec)      rain and wind through the arches; v < 0 blows to the left      B.lean(S, v)  a push on all flames that swings back      B.push(x, v)  a push on the flames near world x (a cut, a foot)
//   B.show(S)    camera far, all seven stands      B.commit(S)  the picture is exactly the rule's row (comes by itself 0.8 s after the hit)      B.xOf(S, i)  world x of the rule's i-th candle      B.count(S, side)
//   B.blaze(S, v, sec, x)  the light runs out over the walls from world x      B.flame(g, x, y, k, side, lean, seed)  one flame anywhere (in S.fx.front: x - ox, fy + y; k its size)
//   B.stand(g, x, y, a)   one iron stand by itself, foot at screen x y, leaning a rad       B.behind(S, a, 1|0) puts a body out into the garden (it is drawn before the columns are)
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], h = R.Grit.h, B = R.CloisterKit = R.CloisterKit || {};
  var GAP = 26, MID = 180, PER = 88, HW = 35, SILL = 20, SPR = 64, TW = 264, TH = 236, FH = 170, N = 7;
  var EM = PR.ember, BO = PR.bone, ST = PR.steel;
  B.X = []; for (var i0 = 0; i0 < N; i0++) B.X.push(MID + (i0 - 3) * GAP); B.H = 26; B.SILL = 224; B.ARCH = [136, 224]; B.TOP = SILL; B.MID = MID;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ------------------------------------------------------------------ what moves by itself
  var A = null, SS = null;
  function fresh() { var i; A = { t: -1, age: 0, jobs: [], wide: 1, slide: 0, ln: [], lv: [], fl: [], puff: [], next: null, due: null, gust: 0, gw: 0, swing: 0, sv: 0, drip: 1, bz: MID, px: [null, null], out: [], raw: 0, rx: 0, br: 0, chips: [] }; for (i = 0; i < N; i++) { A.ln.push(0); A.lv.push(0); A.fl.push(0); } }
  fresh();
  function job(t, f) { A.jobs.push({ t: t, f: f }); }
  function options() { return { row: '', first: 3, who: ['', '', '', '', '', '', ''], lit: [0, 0, 0, 0, 0, 0, 0], lean: 0, gust: 0, rain: 0.7, dim: 0, wet: 1, smoke: [0, 0, 0, 0, 0, 0, 0], down: [0, 0, 0, 0, 0, 0, 0], sill: 0, step: 0, over: 1, blaze: 0, quiet: 0, hold: 0 }; }
  function step(o, t) {
    var dt = t - A.t, i, j, q, a, v, d, w; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt;
    for (i = 0; i < A.jobs.length; i++) if ((A.jobs[i].t -= dt) <= 0) { q = A.jobs.splice(i--, 1)[0]; q.f(); }
    if (A.due && (A.due -= dt) <= 0) { A.due = 0; if (SS) B.commit(SS); }
    if (o.gustT > 0) { o.gustT -= dt; o.gust += (1 - o.gust) * M.min(1, dt * 9); } else if (o.gustT !== undefined) { o.gust = M.max(0, o.gust - dt * 1.6); if (!o.gust) o.gustT = undefined; }
    A.gw = o.gust * (o.gustD || 1);
    A.sv += (-A.swing * 90 - A.sv * 7) * dt; A.swing += A.sv * dt; if (A.slide) { A.slide -= H.sgn(A.slide) * dt * 4.5; if (M.abs(A.slide) < 0.06) A.slide = 0; }
    w = SS && !SS.busy && !SS.over ? 1 : 0; A.wide = cl(A.wide + (w ? 2.6 : -5) * dt, 0, 1);
    for (j = 0; j < 2 && SS; j++) { a = j ? SS.V : SS.P; v = A.px[j] === null ? 0 : (a.x - A.px[j]) / dt; A.px[j] = a.x; if (M.abs(v) > 30 && M.abs(v) < 1500 && !a.hidden) for (i = 0; i < N; i++) { d = M.abs(a.x - B.X[i]); if (d < 24 && a.y > -50) A.lv[i] += cl(v, -420, 420) * dt * 0.075 * (1 - d / 24); } }
    for (i = 0; i < N; i++) { A.lv[i] += (-A.ln[i] * 70 - A.lv[i] * 6) * dt; A.ln[i] = cl(A.ln[i] + A.lv[i] * dt, -1.1, 1.1); if (A.fl[i] > 0) A.fl[i] = M.max(0, A.fl[i] - dt * 2.4); if (o.smoke[i] > 0) o.smoke[i] = M.max(0, o.smoke[i] - dt * 0.4); }
    for (i = A.puff.length - 1; i >= 0; i--) if ((A.puff[i].t += dt) > A.puff[i].l) A.puff.splice(i, 1);
    for (i = A.chips.length - 1; i >= 0; i--) { q = A.chips[i]; q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) { q.y = 0; q.vy *= -0.3; q.vx *= 0.5; if (M.abs(q.vy) < 12) q.vy = q.vx = 0; } }
    if ((o.sill > 0.5) !== !!A.br) { A.br = o.sill > 0.5; if (A.br) { for (i = 0; i < 16; i++) A.chips.push({ x: B.SILL + (h(i, 1, 5) - 0.5) * 50, y: -h(i, 2, 5) * 24, vx: (h(i, 3, 5) - 0.4) * 190, vy: -170 * h(i, 4, 5), s: 2 + 6 * h(i, 5, 5) }); } else A.chips.length = 0; }
    R.Art.wind7 = (R.Art.wind7 || 0) + (A.gw * 200 + A.swing * 60);
    if ((A.drip -= dt * (0.3 + o.rain + o.gust * 2)) < 0) { A.drip = 0.5 + 1.1 * M.random(); if (o.rain > 0.05) { i = M.random(); if (i < 0.4) sfx(o, 'gust', 1.7 + M.random() * 0.7, 0.05 + 0.08 * o.rain); else if (i < 0.75) sfx(o, 'plash', 1.7 + M.random() * 0.8, 0.07 + 0.05 * o.rain); else if (i < 0.97) sfx(o, 'tick', 0.5 + M.random() * 0.5, 0.14); else sfx(o, 'bell_far', 0.42, 0.3); } else if (M.random() < 0.6) sfx(o, 'plash', 2.4 + M.random(), 0.06); }
    if (A.rn === undefined || (A.rn -= dt) < 0) { A.rn = 1.0; if (o.rain > 0.05) sfx(o, 'gust', 2.6, 0.1 * o.rain + 0.12 * o.gust); }      // the floor of sound: one breath laid over the next
  }

  // ------------------------------------------------------------------ the kit
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function slideBy(S, n) { var o = S.o, w = [], l = [], s = [], i; if (!n) return; for (i = 0; i < N; i++) { w.push(o.who[i - n] || ''); l.push(o.lit[i - n] || 0); s.push(0); } l = l.map(function (z) { return z > 0.3 ? 1 : 0; }); o.who = w; o.lit = l; o.smoke = s; o.first += n; A.slide = -n; B.gust(S, n * 0.8, 0.25); }
  function plan(S, r) {
    var o = S.o, q = r && r.set, L = o.row.length, k = r ? r.won === 'r' ? r.r : r.p : 'S', n = { stand: 3, side: r && r.won || 'p', turned: [], shift: 0, dir: k === 'S' ? -1 : k === 'F' ? 1 : 0 };
    if (!q) { n.none = true; n.stand = L ? o.first + L - 1 : 3; } else {
      n.side = q.side; if (!L) { n.stand = 3; } else if (k === 'S') { if (o.first === 0) n.shift = 1; n.stand = o.first - 1 + n.shift; } else if (k === 'F') { if (o.first + L > N - 1) n.shift = -1; n.stand = o.first + L + n.shift; } else n.stand = o.first + q.i;
      n.base = n.stand - q.i; n.turned = q.turned.map(function (i) { return n.base + i; }); if (k === 'G') n.turned = n.turned.filter(function (i) { return i !== n.stand; });
    }
    n.x = B.X[n.stand]; return n;
  }
  B.next = function (S) { return A.next || (A.next = plan(S || SS, null)); };
  B.xOf = function (S, i) { return B.X[cl(S.o.first + i, 0, N - 1)]; };
  B.count = function (S, s) { var n = 0, i; for (i = 0; i < N; i++) if (S.o.who[i] === s && S.o.lit[i] > 0.1) n++; return n; };
  B.light = function (S, i, side, q) {
    var o = S.o, was = o.who[i], x = B.X[i], E = R.Engine; if (i < 0 || i >= N) return; q = q || {}; side = side || 'p'; o.who[i] = side; o.smoke[i] = 0; A.fl[i] = 1; o.lit[i] = 0.35; E.tween(o.lit, i, 1, 0.22, 'out'); if (!q.cold) A.lv[i] += (M.random() < 0.5 ? -4 : 4);
    if (!q.quiet) { if (side === 'p') { H.sfx('ember', 0.9 + 0.12 * i, 1); H.sfx('whoosh_f', 1.7, 0.35); } else { H.sfx('candle_out', 1.7, 0.8); H.sfx('string', 2 + 0.1 * i, 0.22); } H.sfx('glass_clink', 0.6 + 0.05 * i, 0.3); }
    if (side === 'p') S.kit.burst('ember', x, -B.H - 4, was && was !== side ? 12 : 7, -M.PI / 2, 2.2, 1.2); else S.kit.spark(x, -B.H - 6, 7, -M.PI / 2, 1.4, 110, BO[5], BO[3]);
  };
  B.snuff = function (S, i, quiet) { var o = S.o; if (!(o.lit[i] > 0)) return; R.Engine.tween(o.lit, i, 0, 0.12, 'in'); job(0.12, function () { o.lit[i] = 0; o.smoke[i] = 1; }); if (!quiet) { H.sfx('candle_out', 0.9 + 0.06 * i, 0.9); H.sfx('tick', 0.6 + 0.05 * i, 0.5); } };
  B.sweep = function (S, dir, sec) { var n = B.next(S), q = n.turned.slice(), d = dir || n.dir || 1; q.sort(function (a, b) { return (a - b) * d; }); sec = sec === undefined ? 0.3 : sec; q.forEach(function (i, j) { function f() { if (S.o.who[i] !== n.side || S.o.lit[i] < 0.3) B.light(S, i, n.side); B.push(B.X[i] + d * 13, d * 7); } if (j && sec) job(sec * j / q.length, f); else f(); }); return q; };
  B.all = function (S, sec) { var n = B.next(S); sec = sec === undefined ? 0.24 : sec; B.sweep(S, n.dir, n.turned.length ? sec : 0); if (n.none) return; if (n.turned.length) job(sec, function () { B.light(S, n.stand, n.side); }); else B.light(S, n.stand, n.side); };
  B.clear = function (S) { var i; B.gust(S, 1, 0.5); for (i = 0; i < N; i++) if (S.o.lit[i] > 0) (function (i) { job(0.08 + i * 0.05, function () { B.snuff(S, i, i & 1); }); })(i); job(0.75, function () { S.o.who = ['', '', '', '', '', '', '']; S.o.lit = [0, 0, 0, 0, 0, 0, 0]; S.o.row = ''; S.o.first = 3; }); };
  B.gust = function (S, v, sec) { var o = S.o; o.gustD = v < 0 ? -1 : 1; o.gustT = sec || 0.4; A.sv += v * 9; H.sfx('gust', 0.9 + 0.3 * M.random(), 0.5 * M.abs(v) + 0.2); };
  B.lean = function (S, v) { A.sv += v * 12; };
  B.push = function (x, v) { for (var i = 0; i < N; i++) { var d = M.abs(x - B.X[i]); if (d < 30) A.lv[i] += v * (1 - d / 30) * 2; } };
  B.show = function (S) { var m = S.kit.cam; S.P.free = S.V.free = true; m.zf = 1; m.hold = MID; m.look = 0; m.fast = 7; };
  B.commit = function (S) {
    var o = S.o, n = A.next, i, w, k = 0; A.due = 0; if (o.hold || !A.row && A.row !== '') return; o.row = A.row; if (n && n.base !== undefined && o.row.length) o.first = n.base; o.first = cl(o.first, 0, N - M.max(1, o.row.length));
    for (i = 0; i < N; i++) { w = o.row[i - o.first] || ''; if (!w) { if (o.lit[i]) B.snuff(S, i); o.who[i] = ''; } else if (o.who[i] !== w || o.lit[i] < 0.3) (function (i, w) { if (k) job(k * 0.09, function () { B.light(S, i, w); }); else B.light(S, i, w); k++; })(i, w); }
  };
  B.now = function (S, row) { var o = S.o, i, w; o.row = row; o.first = row.length ? cl(3 - (row.length - 1 >> 1), 0, N - row.length) : 3; for (i = 0; i < N; i++) { w = row[i - o.first] || ''; o.who[i] = w; o.lit[i] = w ? 1 : 0; o.smoke[i] = 0; } };
  B.blaze = function (S, v, sec, x) { A.bz = x === undefined ? MID : x; R.Engine.tween(S.o, 'blaze', v, sec || 0.6, 'out'); };
  B.behind = function (S, a, on) { var i = A.out.indexOf(a); if (on && i < 0) A.out.push(a); if (!on && i >= 0) A.out.splice(i, 1); if (!on) a.hidden = false; };
  B.state = function () { return A; };

  // ------------------------------------------------------------------ sheets with darker layings: get(hue, down) every tone `down` steps nearer to ink
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function sheet(w, hh, f) {
    var a = new Int8Array(w * hh), x, y, q = { w: w, h: hh, cv: {} }; for (y = 0; y < hh; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y);
    q.get = function (hue, down) { var k = hue * 8 + (down || 0), c = q.cv[k], g, d, u, i, m; if (c) return c; c = q.cv[k] = document.createElement('canvas'); c.width = w; c.height = hh; g = c.getContext('2d'); d = g.createImageData(w, hh); u = new Uint32Array(d.data.buffer); m = darker(R.Grit.stain.HUES[hue], down || 0).map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c; }; return q;
  }
  function three(w, hh, f) { return [0, 1, 2].map(function (v) { return sheet(w, hh, function (x, y) { return f(x, y, v); }); }); }
  function darker(m, n) { return n ? m.map(function (c, i) { return m[M.max(0, i - n)]; }) : m; }

  var fill = R.Grit.kit.fill, K = R.Grit.kit;
  // the wall between you and the garden. u: from the middle of a column, hh: height over the floor. -> tone, -1 open. mode 0 as it is, 1 lit: what the stone really looks like, 2 the broken arch, 3 the step
  function wall(x, y, v, mode) {
    var u = K.md(x, PER), c = u < PER / 2 ? u : u - PER, hh = TH - 1 - y, f = K.fl(x + v * 37, y), s = K.st(x * 2 + v * 19, y * 2 + v * 11), j = (f - 0.5) * 1.6, a = PER / 2 - M.abs(c), r = M.sqrt(a * a + (hh - SPR) * (hh - SPR)), ac = M.abs(c) + j * 0.5, side = c + j * 0.4, lit = mode === 1, e, n, t;
    if (mode > 1 && u > 8 && u < PER - 8 && hh < SPR) { if (mode === 3 && a < 21) return hh < 4 + j ? 0 : -1; if (mode === 2) { e = 5 + 9 * h(u >> 3, 3, 9) + (u < 26 ? (26 - u) * 1.1 : u > 66 ? (u - 66) * 0.9 : 0); if (hh > e + j) return -1; if (hh > e - 2 && s > 0.35) return 4; return 0; } }
    if (hh > SILL + 1 + j * 0.4 && hh < SPR - 7) {      // two short shafts
      t = 8.4 + (hh < SILL + 6 ? 1.8 : 0) - 0.5 * M.sin((hh - SILL) / 38 * 3.1); if (ac > t) return -1; if (hh > SILL + 5 && M.abs(c + j * 0.3) < 1.1) return -1; if (hh < SILL + 6 && hh > SILL + 4.5) return lit ? 4 : s > 0.5 ? 3 : 0;
      if (lit) { n = M.sin((hh * 0.55 + (c < 0 ? c : -c) * 0.9)); e = M.abs(c); return e < 2.2 || e > 7.4 ? 1 : n > 0.35 ? (s > 0.25 ? 5 : 4) : n > -0.25 ? 3 : 1; }      // twisted like rope
      if (ac > t - 1.3) return s > 0.4 ? 5 : 2; if (side > 1.1 && side < 2.3 && s > 0.62) return 3; return s > 0.96 ? 1 : 0;
    }
    if (hh >= SPR - 7 && hh < SPR) {      // the capital: a heavy cushion
      t = 9 + (hh - SPR + 7) * 0.62; if (ac > t) return -1; if (hh >= SPR - 2) return lit ? 5 : ac > t - 2 || s > 0.75 ? 4 : 0; if (lit) return M.abs(M.sin(c * 0.9 + (hh & 2))) > 0.6 ? 4 : 1; return ac > t - 1.4 ? 4 : 0;
    }
    if (hh >= SPR && r < HW + j * 0.5) return -1;
    if (hh <= SILL + 1 + j * 0.4) {      // the low wall
      if (hh > SILL - 1.4) return s > 0.16 ? (s > 0.6 ? 6 : 5) : 3; if (hh > SILL - 4) return s > 0.8 ? 2 : 0; if (lit) { if (hh > SILL - 6 || hh < 3) return 1; n = K.md(x, 11); return n < 1.5 ? 1 : M.abs(M.sin((n - 6) * 0.5)) * 9 + 4 > hh - 1 ? (s > 0.4 ? 3 : 2) : 1; }
      return K.md(x + (hh > 9 ? 13 : 0), 29) < 1 || M.abs(hh - 9) < 0.6 ? (s > 0.62 ? 2 : 0) : s > 0.955 ? 1 : 0;
    }
    if (r < HW + 11) {      // the ring of cut stones; its edge is wet
      n = M.atan2(hh - SPR, a * H.sgn(c)) * 5.1; e = n - M.floor(n); if (r < HW + 1.6) return s > 0.2 ? (s > 0.7 ? 6 : 5) : 3; if (e < 0.08) return lit ? 0 : s > 0.6 ? 2 : 0; if (r > HW + 9.6) return lit ? 4 : s > 0.55 ? 3 : 0; if (lit) { t = r - HW; return (t > 3 && t < 8 && M.abs(e - 0.55) < 0.3 - 0.05 * M.abs(t - 5.5)) ? (s > 0.4 ? 5 : 4) : 2; } return s > 0.93 && r < HW + 6 ? 2 : 0;
    }
    if (hh > 113 + j * 0.4 && hh < 119) { if (hh < 115) return s > 0.4 ? 3 : lit ? 2 : 0; return lit ? (K.md(x, 8) < 5 ? 4 : 1) : K.md(x, 8) < 5 && s > 0.66 ? 2 : 0; }
    if (hh <= 114) { if (lit) { t = M.sqrt(c * c + (hh - 93) * (hh - 93)); n = M.atan2(hh - 93, c); return t < 4 ? 5 : t < 11 && M.abs(M.sin(n * 3)) * 11 > t - 1 ? 4 : t < 12.6 && t > 11 ? 1 : 2; } return s > 0.95 ? 1 : 0; }      // a rose cut into the stone over each column
    // the vault: ribs that come towards you over your head, from each column a fan of them
    e = hh - 119; n = M.abs(c) / (1 + e * 0.02); t = M.abs(c - e * 0.42) < 2.2 + e * 0.02 || M.abs(c + e * 0.42) < 2.2 + e * 0.02 || M.abs(c) < 1.6 + e * 0.012; if (M.abs(K.md(e, 40) - 38 + M.abs(c) * 0.09) < 1.6) t = true;
    if (t) return lit ? (s > 0.3 ? 4 : 3) : s > 0.8 - (e < 30 ? 0.12 : 0) ? 1 : 0; if (lit) return s > 0.75 ? 2 : s < 0.3 ? 0 : 1; return 0;
  }
  function tree(x, y, cx, base, w, hh) { var u = (x - cx) / w, t = (base - y) / hh; if (t < 0 || t > 1) return M.abs(x - cx) < 1.5 && t < 0 && y < base + 4; return M.abs(u) < 0.5 * M.pow(1 - t, 0.55) * (0.86 + 0.28 * h(M.floor(y / 5), cx, 8)); }
  // the garden: a wet lawn between four such walks, the far one with its row of small round arches, clipped trees, a well
  function garden(x, y, v) {
    var f = K.fl(x + v * 41, y), s = K.st(x * 2 + v * 23, y * 2 + x + v * 9), j = (f - 0.5) * 2.4, b = K.big(x + v * 3, y * 1.7, 24), u, t, X = K.md(x, TW), roof = 46 + j * 0.5, d;
    d = M.abs(X - 150); if (y > 96 && y < 122 && d < 12 + j * 0.4) { if (y > 110) return d > 10.6 ? 5 : y < 112 ? 6 : 1; if (d > 9 && d < 11.4) return 0; if (y > 95 && y < 98.4) return 0; if (d < 0.8 && y < 108) return 0; if (M.abs(d - 1) < 2.6 && y > 104 && y < 109) return 0; }      // the well
    if (tree(X, y, 62, 116, 21, 66) || tree(X, y, 226, 119, 24, 78)) return s > 0.8 ? 3 : s < 0.12 ? 1 : 2;
    if (y < roof) { b += (s - 0.5) * 0.25; return y > roof - 1.6 ? 6 : b > 0.56 ? 6 : b > 0.34 ? 5 : 4; }
    if (y < roof + 17) { t = K.md(X + y * 0.3, 7); return y > roof + 15 ? 2 : t < 1 && s > 0.3 ? 2 : s > 0.75 ? 4 : 3; }
    if (y < 96) { u = K.md(X, 15) - 7.5; t = y - roof - 26; if (t < 0 ? u * u + t * t < 27 : M.abs(u) < 5.2) return y > 92 ? 4 : s > 0.7 ? 1 : 2; return s > 0.7 ? 5 : 4; }
    if (y < 98) return 5; t = (y - 98) / 40; b = K.big(x * 0.6, y * 3 + v, 10); if (b > 0.62) return s > 0.35 ? 6 : 5; return s > 0.8 - t * 0.2 ? 5 : s < 0.25 ? 3 : 4;
  }
  // wet slabs: black, joints that run away from you, the arches' light lies on them in torn dashes
  function slabs(x, y, v, wet) {
    var f = K.fl(x + v * 31, y), s = K.st(x * 2 + v * 17, y * 3 + v * 7), row = M.floor(M.log(1 + y / 7) * 3.1), y0 = 7 * (M.exp(row / 3.1) - 1), w = 34 + row * 13, c = x - TW / 2, q = c / (1 + y * 0.012), k = K.md(q + row * 19, w), u = M.abs(K.md(c, PER) - PER / 2);
    if (y < 2) return s > 0.4 ? 3 : 1; if (y - y0 < 1.1) return s > 0.5 ? 2 : 0; if (k < 1.2) return s > 0.7 ? 2 : 0;
    if (wet && y > 3 && y < 92 && u < HW - 3 - (f - 0.5) * 16) { q = h(y >> 1, M.floor((x + v * 5) / 19), 30 + v); if (q > 0.62 + y * 0.0036) return q > 0.93 ? 5 : q > 0.8 ? 3 : 2; }
    return s > 0.95 ? 1 : 0;
  }

  function views(p) {      // p.X the column of a world x when the lens grows only the bodies; p.R the column of a place in the row, which draws together while you choose
    var q = R.Lens7.state(), zf = q.gl && !q.dead && q.sw >= 90 && q.sw < 180 ? 180 / q.sw : 1, w = A.wide * A.wide * (3 - 2 * A.wide); p.zf = zf; p.Z = zf >= 1.99 ? 1 : zf;
    p.X = function (x) { return M.round(90 + (x - A.raw - 90) * p.Z); }; p.R = function (x, z) { z = z || p.Z; return M.round((90 + (x - A.raw - 90) * z) * (1 - w) + (90 + x - MID) * w); }; return p;
  }
  function night(o) { var n = o.row.length; return n >= 5 ? 1 : 0; }

  function strokes(p, n, seed, len, c0, c1, y0, y1, sl, sp, col) {      // rain: slanted strokes on whole pixels
    var i, j, x, y, l, k, c, a = p.t * sp; for (i = 0; i < n; i++) {
      k = 0.7 + 0.6 * h(i, seed, 41); l = len * (0.6 + 0.8 * h(i, seed, 42)); y = y0 + K.md(h(i, seed, 43) * 999 + a * k, y1 - y0 + l) - l; x = K.md(h(i, seed, 44) * 997 + a * k * sl - p.cx * col, 230) - 25; c = i % 3 ? c0 : c1;
      for (j = 0; j < l; j += 3) if (y + j >= y0) fill(p.g, c, x + j * sl, y + j, 1, 3);
    }
  }
  // one flame. pen(c, x, y, w, h) in screen pixels, x y the wick
  function flame(pen, x, y, k, side, lean, seed, t) {
    var n = M.floor(t * 12 + seed * 5), hh, j, w, u, a = lean, c, b; if (k <= 0.02) return;
    if (side === 'p') {
      hh = k * (13 + 5 * h(n, seed, 3)); b = k * (8.6 + 1.6 * h(n, seed, 4)); a += 0.18 * M.sin(t * 7 + seed * 2);
      for (j = 0; j < hh; j++) { u = j / hh; w = b * (u < 0.24 ? 0.62 + u * 1.6 : M.pow(1 - (u - 0.24) / 0.76, 0.8)) + (h(j, n, seed) - 0.5) * 1.6; if (w < 0.8) w = 0.8; c = x + a * j * (0.5 + u * 0.7) + M.sin(t * 13 + j * 0.5 + seed) * u * 1.3; pen(u > 0.86 ? EM[2] : EM[3], c - w / 2, y - j, w, 1); if (u < 0.66 && w > 3) pen(EM[4], c - w * 0.29, y - j, w * 0.58, 1); if (u > 0.06 && u < 0.38 && w > 5) pen(BO[5], c - w * 0.13, y - j, w * 0.28, 1); }
      j = hh * (1.2 + 0.5 * h(n >> 1, seed, 6)); if (h(n >> 1, seed, 7) > 0.45) pen(EM[3], x + a * j * 1.3 + (h(n, seed, 8) - 0.5) * 5, y - j, 1, 2);
    } else {
      hh = k * (15 + 2 * h(n, seed, 3)); a *= 0.55; for (j = 0; j < hh; j++) { u = j / hh; w = u < 0.12 ? 2 : u < 0.55 ? 3 * k + 0.4 : u < 0.8 ? 2 : 1; c = x + a * j * u; pen(BO[5], c - w / 2, y - j, w, 1); }
      pen(BO[2], x - 1, y - 1, 2, 2); smoke(pen, x + a * hh * 0.9, y - hh - 2, 22 * k, seed, t, a);
    }
  }
  function smoke(pen, x, y, l, seed, t, a) { for (var j = 0; j < l; j += 2) { if (h(j >> 1, M.floor(t * 6) + seed, 12) < 0.12 + j / l * 0.4) continue; pen(INK, x + M.sin(t * 2.4 - j * 0.24 + seed) * (0.6 + j * 0.13) + a * j * 0.7, y - j, j < l * 0.4 ? 2 : 1, 2); } }
  function iron(pen, x, y, z, a, m, has, side) {      // a stand: three feet, a rod with a knot, a pan, a spike
    var c = M.cos(a), s = M.sin(a), j, hh = 21 * z; function at(u, v) { return [x + u * c + v * s, y - v * c + u * s]; }
    for (j = 0; j < hh; j++) { var q = at(0, j), w = j > hh * 0.5 && j < hh * 0.5 + 3 * z ? 4 : j < 2 * z ? 3 : 2; if (M.abs(c) > 0.6) { pen(m[0], q[0] - w / 2, q[1], w, 1); if (h(j >> 1, x | 0, 4) > 0.45) pen(m[4], q[0] - w / 2, q[1], 1, 1); } else { pen(m[0], q[0], q[1] - w / 2, 1, w); pen(m[4], q[0], q[1] - w / 2, 1, 1); } }
    if (a < 0.5) for (j = 0; j < 6 * z; j++) { pen(m[0], x - j - 1, y - 5 * z + j * 0.9, 2, 1); pen(m[0], x + j, y - 5 * z + j * 0.9, 2, 1); }
    for (j = -4 * z; j <= 4 * z; j++) { q = at(j, hh); pen(m[0], q[0], q[1], 1, 2); pen(m[M.abs(j) > 2.4 * z ? 5 : 3], q[0], q[1] - 1, 1, 1); }
    for (j = 0; j < (has ? 5 : 7) * z; j++) { q = at(0, hh + 1 + j); if (has) { pen(side === 'p' ? BO[4] : BO[5], q[0] - 1, q[1], 3, 1); if (j < 2) pen(m[2], q[0] + 1, q[1], 1, 1); } else pen(m[0], q[0] - (j < 3 * z ? 1 : 0), q[1], j < 3 * z ? 2 : 1, 1); }
    if (!has) { q = at(0, hh + 7 * z); pen(m[5], q[0], q[1], 1, 1); }
  }
  function row(p, pen, z) {
    var o = p.o, i, x, a, q, hop, w, y, l; for (i = 0; i < N; i++) {
      x = p.R(B.X[i], z); if (x < -30 || x > 210) continue; a = cl(o.down[i], 0, 1) * 1.5; w = o.who[i] && (o.lit[i] > 0 || o.smoke[i] > 0 || o.hold); iron(pen, x, 0, z, a, p.m, !!w, o.who[i]);
      hop = A.slide ? A.slide * GAP * z * (1 - A.wide) + A.slide * GAP * A.wide : 0; y = -26 * z * M.cos(a) + (hop ? -M.sin(M.min(1, M.abs(A.slide)) * M.PI) * 12 : 0); q = 26 * z * M.sin(a); l = o.lean + A.ln[i] + A.swing + A.gw * 0.9 + (hop ? -A.slide * 0.9 : 0);
      if (o.lit[i] > 0) { flame(pen, x + q + hop, y, (o.lit[i] + A.fl[i] * 0.4) * z, o.who[i], 1.15 * l / M.sqrt(1 + l * l), i, p.t); if (A.fl[i] > 0.75) star(pen, x + q, y - 6 * z, 15 * z, o.who[i] === 'p' ? EM[4] : BO[5], i); }
      else if (o.smoke[i] > 0) smoke(pen, x + q, y - 2 - (1 - o.smoke[i]) * 14, 34 * o.smoke[i] * z, i, p.t, A.gw * 0.6);
    }
  }
  function star(pen, x, y, r, c, s) { var i, j, a; for (i = 0; i < 6; i++) { a = i * 1.047 + s; for (j = r * 0.55; j < r; j += 1) pen(c, x + M.cos(a) * j, y + M.sin(a) * j, 1, 1); } }

  // the light of a flame on the wall over it and under it: there the stone shows what it is
  function pool(p, cx, cy, r, ry, sh) {
    var j, w, y, x0, x, top = p.fy - TH, b = R.Grit.beat ? R.Grit.beat() : 0; for (j = -ry; j < ry; j += 2) { w = M.sqrt(1 - j * j / ry / ry) * r * (0.86 + 0.24 * h(j >> 1, b, 51)); y = cy + j; if (y < top || y > p.fy - 2 || w < 2) continue; x = M.round(cx - w); w = M.round(w * 2); x0 = K.md(x - p.wx, TW); while (w > 0) { var n = M.min(w, TW - x0); p.g.drawImage(sh, x0, y - top, n, 2, x, y, n, 2); x += n; w -= n; x0 = 0; } }
  }
  function behind(p) {
    var g = p.g, o = p.o, q = p.q, v = p.v, fy = p.fy, m0 = p.m, D = M.round(cl(o.dim, 0, 1) * 5), dn = M.min(6, D + (o.blaze > 0.3 ? 0 : night(o))), m = darker(m0, dn), i, x, y, j, t, top = fy - TH, wx, c, n, k, a;
    fill(g, m0[0], 0, 0, 180, fy + 2);
    x = -K.md(p.cx * 0.35 + 20, TW); for (i = 0; i < 2; i++) g.drawImage(q.garden[v].get(p.hue, dn), M.round(x) + i * TW, fy - 134);
    if (o.rain > 0) { strokes(p, M.round(40 * o.rain), 1, 10, m[6], m[3], fy - 110, fy - 18, -0.3 - A.gw * 0.4, 260, 0.4); }
    for (i = 0; i < A.out.length; i++) { a = A.out[i]; a.hidden = false; R.Art.live7(g, a, a.x - A.raw, fy + a.y, p.t, 0, 0); a.hidden = true; }      // out there
    if (o.rain > 0) strokes(p, M.round(36 * o.rain + 16 * o.gust), 2, 20, m[6], m[2], fy - 112, fy - 14, -0.34 - A.gw * 0.5, 420, 0.8);
    // the eaves run over: strings of drops before each arch, they burst on the sill
    wx = p.wx = -K.md(p.cx - MID + 90 - 90, PER) - PER; wx = p.wx = M.round(90 + (MID - A.raw - 90)) - PER * 3;
    for (k = 0; k < 8; k++) { c = p.wx + k * PER + PER / 2; if (c < -50 || c > 230) continue; for (j = 0; j < 5; j++) { x = c - 27 + j * 13 + (h(j, k, 61) - 0.5) * 7; a = M.sqrt(M.max(0, HW * HW - (x - c) * (x - c))); y = fy - SPR - a; n = (fy - SILL) - y; for (i = 0; i < 3; i++) { t = K.md(p.t * (1.5 + 0.3 * h(j, k, 62)) + i / 3 + h(j, k, 63), 1); if (h(i + M.floor(p.t * 1.5), j, 64) > 0.25 + 0.7 * o.rain) continue; fill(g, m[6], x, y + t * t * n, 1, 2 + 9 * t); } } }
    // the wall
    i = o.step >= 0.5 ? q.step : o.sill > 0.5 ? q.broken : null; for (k = 0; k < 7; k++) { x = p.wx + k * PER; if (x < -PER || x > 180) continue; g.drawImage((i && k === 3 ? i : q.wall)[v].get(p.hue, D), 0, 0, PER, TH, x, top, PER, TH); }
    if (o.sill > 0 && o.sill <= 0.5) for (j = 0; j < 40 * o.sill * 2; j++) { x = p.wx + PER * 3 + 44 + j * 0.6 * (j & 1 ? 1 : -1) + (h(j, 1, 65) - 0.5) * 6; fill(g, m[5], x, fy - SILL + j * 0.4, 2, 1); }
    if (D < 5) for (i = 0; i < N; i++) if (o.lit[i] > 0.05) { a = o.lit[i] + A.fl[i] * 0.7; x = p.R(B.X[i]); y = fy - 26 * p.Z; c = q.lit[(v + i) % 3].get(p.hue, o.who[i] === 'p' ? 1 : 2); if (o.who[i] === 'p') { pool(p, x + (A.ln[i] + A.swing) * 7, y - 86, M.round(27 * a), M.round(38 * a), c); pool(p, x, y + 3, M.round(17 * a), M.round(20 * a), c); } else { pool(p, x, y - 86, M.round(9 * a), M.round(44 * a), c); pool(p, x, y + 2, M.round(9 * a), M.round(16 * a), c); } }
    if (o.blaze > 0) { a = q.lit[v].get(p.hue); g.save(); K.torn(g, p.R(A.bz), fy - 40, 12 + o.blaze * 230); g.clip(); for (k = 0; k < 4; k++) g.drawImage(a, p.wx + (k - 1) * TW, top); g.restore(); }
    // splashes on the sill
    n = M.round(16 * o.rain); for (i = 0; i < n; i++) { t = p.t * 3 + h(i, 1, 66); j = M.floor(t); t -= j; x = K.md(h(i, j, 67) * 220 - p.cx, 200) - 10; if (M.abs(K.md(x - p.wx + PER / 2, PER) - PER / 2) < 9) continue; fill(g, m[6], x - t * 4, fy - SILL - 3 - 7 * t * (1 - t) * 2, 1, 1); fill(g, m[6], x + 1 + t * 4, fy - SILL - 3 - 8 * t * (1 - t) * 2, 1, 1); if (t < 0.25) fill(g, m[6], x - 1, fy - SILL - 2, 4, 1); }
  }
  function floor(p) {
    var g = p.g, o = p.o, q = p.q, fy = p.fy, D = M.round(cl(o.dim, 0, 1) * 4), i, j, x, w, c, n, t, k; x = p.wx + PER * 3 - PER / 2 - TW / 2 - PER; x -= Math.ceil((x) / TW) * TW; for (k = 0; k < 2; k++) g.drawImage((o.wet > 0.3 ? q.floor : q.dry)[p.v].get(p.hue, D), x + k * TW, fy); fill(g, p.m[0], 0, fy + FH, 180, 400);
    if (o.wet > 0.05) for (i = 0; i < N; i++) if (o.lit[i] > 0.05) {      // flames on wet stone
      n = M.floor(p.t * 8); for (j = 7; j < (o.who[i] === 'p' ? 74 : 60) * o.wet; j += 2 + (j >> 4)) { t = j / 74; if (h(j, n + i, 71) < 0.22 + t * 0.35) continue; w = o.lit[i] * (o.who[i] === 'p' ? 7 + 5 * h(j, n, 72) - t * 4 : 2 + 1.4 * h(j, n, 72)); x = p.R(B.X[i]) + M.sin(p.t * 5 + j * 0.8 + i) * (1 + t * 3.4) + A.ln[i] * 3; c = o.who[i] === 'p' ? (t < 0.26 ? EM[4] : t < 0.62 ? EM[3] : EM[2]) : t < 0.5 ? BO[5] : BO[3]; fill(g, c, x - w / 2, fy + j, w, 1); }
    }
    n = M.round((6 * o.rain * o.wet + 26 * o.gust)); for (i = 0; i < n; i++) { t = p.t * 2.2 + h(i, 5, 66); j = M.floor(t); t -= j; x = h(i, j, 68) * 190 - 5; k = fy + 5 + h(i, j, 69) * 62; w = 2 + t * 9; if (h(i, j, 70) < 0.5) fill(g, p.m[4], x - w / 2, k, 2, 1); fill(g, p.m[t < 0.4 ? 5 : 3], x - w / 3, k + 1, w * 0.7, 1); fill(g, p.m[4], x + w / 2, k, 2, 1); }      // rings on the floor
    for (i = 0; i < A.chips.length; i++) { c = A.chips[i]; x = p.X(c.x); fill(g, p.m[0], x - c.s / 2, fy + c.y - c.s * 0.7, c.s, c.s); fill(g, p.m[5], x - c.s / 2, fy + c.y - c.s * 0.7, c.s - 1, 1); }
    if (!o.over) row(p, function (c, x, y, w, hh) { fill(g, c, x, fy + y, w, hh); }, p.Z);
  }
  // Before the bodies: a finished pixel is 1 / zoom of a unit there. This pen paints whole finished pixels, whatever the lens does
  function finePen(p) {
    var g = p.g, st = 1 / p.zf, fy = p.fy0, sx = M.round(((180 - 180 * st) / 2 + A.raw) / st) * st - A.raw; return function (c, x, y, w, hh) { x = M.round(x); y = M.round(y); w = M.max(1, M.round(w)); hh = M.max(1, M.round(hh)); var a = M.floor(2 * (sx + (x + 0.5) * st)) / 2, b = M.floor(2 * (sx + (x + w - 0.5) * st)) / 2 + 0.5, d = M.floor(2 * (fy + (y + 0.5) * st)) / 2, e = M.floor(2 * (fy + (y + hh - 0.5) * st)) / 2 + 0.5; g.fillStyle = R.Pal.hex[c]; g.fillRect(a, d, b - a, e - d); };
  }
  function front(p) {
    var o = p.o, pen, i, x, y, j, l, k, sl; p.fy0 = p.fy; views(p); pen = finePen(p); if (o.over) row(p, pen, p.zf);
    if (o.gust > 0.02) for (i = 0; i < 34 * o.gust; i++) { l = 16 + 22 * h(i, 9, 81); sl = -(0.9 + 0.5 * h(i, 9, 82)) * A.gw / o.gust; k = p.t * (520 + 200 * h(i, 9, 83)); y = K.md(h(i, 9, 84) * 999 + k, 300) - 200; x = K.md(h(i, 9, 85) * 999 - k * sl, 260) - 40; for (j = 0; j < l; j += 2) if (y + j < 40) pen(i % 4 ? p.m[6] : p.m[4], x - (y + j) * sl * 0, y + j, 1, 2), x -= sl * 2; }
  }

  var place = R.Grit.place({
    id: 'cloister', bounds: [-20, 380], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return [m[0], m[1], m[0], m[2], m[1], m[5]]; },
    build: function () {
      function tile(mode, w) { return three(w || PER, TH, function (x, y, v) { return wall(x, y, v, mode); }); }
      return { wall: tile(0), broken: tile(2), step: tile(3), lit: tile(1, TW), garden: three(TW, 140, garden), floor: three(TW, FH, function (x, y, v) { return slabs(x, y, v, true); }), dry: three(TW, FH, function (x, y, v) { return slabs(x, y, v, false); }) };
    },
    back: function (p) { step(p.o, p.t); views(p); behind(p); }, floor: function (p) { if (!p.X) views(p); floor(p); }, front: front
  });
  function arena(o) { var q = place(o), b = q.back; q.back = function (g, t, cam, op) { A.raw = cam && cam.x || 0; b.call(q, g, t, cam, op); }; return q; }

  // one flame or one stand anywhere, for the moves: screen place in units (as in S.fx.front: x - ox, fy + y)
  B.flame = function (g, x, y, k, side, lean, seed) { flame(function (c, a, b, w, hh) { fill(g, c, a, b, w, hh); }, x, y, k === undefined ? 1 : k, side || 'p', lean || 0, seed || 9, A.t); };
  B.stand = function (g, x, y, a) { iron(function (c, u, b, w, hh) { fill(g, c, u, b, w, hh); }, x, y, 1, a || 0, R.Grit.stain.HUES[0], false); };

  // ------------------------------------------------------------------ the room
  F.room('cloister', { phrases: false, name: 'THE CLOISTER', arena: arena, who: R.Rig7.BODY.cloister ? 'cloister' : 'r1', span: [110, 250], mid: MID, options: options, music: 'room_draught', text: {
    says: '"MIND THE WAX."',
    break: { act: 'YOU PINCH OUT HIS LAST FLAME.', after: ['THE WALK IS DARK FROM END TO END.', 'NOBODY COMES TO LIGHT IT.'] },
    letup: { act: 'YOU LIGHT HIS WICK WITH YOURS.', after: ['YOU LIGHT ALL SEVEN TOGETHER.', 'THE RAIN STOPS.'] },
    betray: { act: 'YOU SHIELD HIS FLAME. YOU BLOW.', after: ['HE THANKED YOU FOR YOUR HANDS.', 'THEN IT WAS DARK.'] } } });
  F.on('cloister', {
    floors: function (L, HH) { return [L.y - 27, M.max(L.y - 27, M.round(HH * 0.64))]; },
    start: function (S, F0) { fresh(); SS = S; A.row = F0.row || ''; B.now(S, A.row); },
    before: function (S, F0, r) { if (A.due) B.commit(S); A.jobs.length = 0; S.o.hold = 0; A.next = plan(S, r); if (A.next.shift) slideBy(S, A.next.shift); A.row = F0.row; },
    hit: function (S, F0, r) { A.row = F0.row; A.due = 0.8; },
    turn: function (S) { if (A.due) B.commit(S); S.o.rain = 0.7 + 0.3 * M.min(1, S.o.row.length / 5); }
  });

  // ------------------------------------------------------------------ the upper row: the seven stands, small
  R.NightRooms.add('cloister', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, i, x, c, q = F0.row || '', f, o = sc && sc.stage && sc.stage.o, n = M.floor(R.Engine.real * 8); R.NightRooms.row(g, F0, y, sc, U);
    f = o && o.row === q && o.first !== undefined ? o.first : q.length ? cl(3 - (q.length - 1 >> 1), 0, N - q.length) : 3;
    for (i = 0; i < N; i++) { x = 68 + i * 7; c = q[i - f]; R.D.rect(g, x, y + 10, 5, 1, S.DUST); R.D.rect(g, x + 2, y + 11, 1, 2, S.DUST); if (!c) { R.D.rect(g, x + 2, y + 7, 1, 3, S.DEEP); continue; } if (c === 'p') { R.D.rect(g, x, y + 5, 5, 5, EM[3]); R.D.rect(g, x + 1, y + 3, 3, 2, EM[3]); R.D.rect(g, x + 2 + ((n + i) & 1), y + 1, 1, 2, EM[3]); R.D.rect(g, x + 1, y + 6, 3, 4, EM[4]); } else { R.D.rect(g, x + 2, y + 1, 1, 9, S.WHITE); R.D.rect(g, x + 1, y + 5, 3, 4, S.WHITE); } }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
