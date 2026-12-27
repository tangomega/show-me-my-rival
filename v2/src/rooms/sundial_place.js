// SHOW ME MY RIVAL 2.0 - the Eclipse: its name, words and options, its place, and the page that turns over. By day the picture is white with black bodies, by night black with bone edges.
// OPTIONS (S.o; start / before / hit below keep them in line with the rule):
//   dark 0|1   night.   sweep { on, k 0..1, dir 1|-1, to 0|1, from '' | 'split' (out of the crack of the stone) | 'rise' (a sheet pulled up at sweep.x, to sweep.k) }  the other page. B.flip runs it; a move may hold it by hand
//   turn       angle of the dial in rad.   hour  where the shadows point: 0 towards us, + right, PI behind
//   rays { p, r }   cut slits. yours down the left edge of the fin, his down the right
//   fin { x, to (a place it goes to; else it keeps away from him, so that he stands before the sky), hold 1 (it stays), crack, down 0..1 (its half has fallen), side (which), lay (to which side, rad: set by itself), out 0..1 (the loser's slits close), auto, show, shade }
//   flash > 0.5  white and black bodies.   stars, low (evening) 0..1.   shade { p, r } cast shadows.   bare 0|1.   ring 0|1  his half ring in his hand.   plate 0..1 his cloak, scarf 0|1 the red line on it
// GROUND: B.at(a, r) -> { x, y, near }: angle a (0 nearest to us, + right, PI behind the fin), r units from its foot. y goes into actor.y with actor.deep = the same. The line they fight on is WALK = 34 in front of the middle.
// KIT R.DialKit = B:
//   B.flip(S, sec, dir, to)       the page turns over. Inside an exchange only when the rule says so and only once (give `to` to force it)
//   B.ray(S, side, x, y, sec)     a stroke flies from there into the fin and cuts the next slit. The hit hook does it if your move has not
//   B.round(S, da, sec)  dial and camera turn     B.hand(S, hour, sec)  the shadows go there
//   B.shadow(S, a, on)            gives an actor that is now the shadow of a     B.shade(g, S, actor, x, y, col)  the shadow of any actor on a layer
//   B.gift(S, W, Z)               coroutine: the fifth ray by night leaves W, whom Z has hit. It splits the stone: his half comes down on you, or the day comes through to both
//   B.split(S, side)   B.now(S)   B.page(x, y)   B.slit(S, side, i)   B.ink(S)   B.plate(g, x, y, h, w, ang)  his cloak by itself; w < 0: seen from behind
(function (R) {
  'use strict';
  var fall = 0;
  var M = Math, F = R.Fort, H = F.H, G = R.Grit, h = G.h, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, PI = M.PI, TAU = PI * 2, WALK = 34, CAM = 250, UP = 64, RIM = 205, FH = 235, HOURS = [0.62,-0.5,0.95,-0.86,0.34,-1.02,0.78,-0.3];
  var B = R.DialKit = R.DialKit || {}, A = null, ST = null, LP = null, RAW = 0, fill = G.kit.fill, CUR = null, NIGHT = 0;
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function fresh() { A = { t: -1, real: 0, tw: [], fly: [], twin: { p: null, r: null }, age: { p: [], r: [] }, wait: { p: 0, r: 0 }, sw: null, ex: false, did: false, sent: false, need: null, n: 0, F: null, dust: [], split: 0, tone: -1, held: false }; }
  fresh();
  function tween(o, k, b, sec, ease, end) { var i; for (i = A.tw.length - 1; i >= 0; i--) if (A.tw[i].o === o && A.tw[i].k === k) A.tw.splice(i, 1); A.tw.push({ o: o, k: k, a: o[k], b: b, t: 0, sec: sec || 0.01, e: ease || io, end: end }); }
  function io(u) { return u * u * (3 - 2 * u); } function out(u) { u = 1 - u; return 1 - u * u * u; }
  function room() { return F.rooms.sundial && F.rooms.sundial.o; }

  // -- the kit
  function gr(Z) { return UP * CAM / (CAM - M.min(Z, 215)) - (UP + 10); }  // row of a depth, 0 = the walking line (floor)
  B.at = function (a, r) { var x = M.sin(a) * r, z = M.cos(a) * r, s = CAM / (CAM - z), o = room(); return { x: (o && o.fin ? o.fin.x : 180) + x * s * CAM / (CAM - WALK) / 1.337, y: gr(z) - gr(WALK), near: z }; };
  B.flip = function (S, sec, dir, to, from) {
    var o = S.o, w = o.sweep, up = w.on && w.from === 'rise'; if (to === undefined) { if (A.ex && (A.did || A.need === null)) return; to = A.ex ? A.need : o.dark ? 0 : 1; } A.did = true; to = to ? 1 : 0; if (to === (o.dark ? 1 : 0) && !(A.sw && A.sw.to !== to)) { if (up) w.on = 0; return; } if (A.sw) o.dark = A.sw.to;
    A.sw = { t: 0, sec: sec || 0.2, to: to, k: up ? w.k : 0 }; w.on = 1; w.k = A.sw.k; w.dir = dir || 1; w.to = to; w.from = from || (up ? 'rise' : ''); B.hand(S, o.hour + TAU * (dir || 1), (sec || 0.2) * 2.6); tween(o, 'turn', o.turn + 0.8 * (dir || 1), (sec || 0.2) * 3, out);
    sfx('eclipse', to ? 0.6 : 1.3,1); sfx('big_bell', to ? 0.42 : 0.85,0.55); sfx('curtain', to ? 0.7 : 1.2,0.8); if (to) sfx('gust', 0.5,0.4);
  };
  B.ray = function (S, side, x, y, sec) { A.sent = true; var i = S.o.rays[side], n = 0, j; for (j = 0; j < A.fly.length; j++) if (A.fly[j].side === side) n++; i = A.ex && A.led ? i - 1 : i; i = M.max(0, M.min(4, i)); A.fly.push({ side: side, i: i, x: x, y: y, t: 0, sec: sec || 0.34 }); sfx('ring_out', 1.5,0.35); };
  B.round = function (S, da, sec) { tween(S.o, 'turn', S.o.turn + da, sec || 0.6, io); };
  B.hand = function (S, to, sec) { tween(S.o, 'hour', to, sec || 0.5, io); };
  function level(a) { a.deep = 0; a.near = WALK; a.veil = false; a.sink = false; a.airborne = false; }
  B.shadow = function (S, a, on) { var s = a === S.P ? 'p' : 'r', q = null; if (on) { q = S.kit.actor(a.who, a.x, a.flip); q.flip = a.flip; q.y = a.y; q.isShadow = true; S.kit.play(q, a.clip); } A.twin[s] = q; return q; };
  B.now = function (S) { var o = S.o, i; A.tw.length = A.fly.length = A.dust.length = 0; A.sw = null; o.sweep.on = 0; o.sweep.k = 0; o.sweep.from = ''; A.twin.p = A.twin.r = null; A.split = o.fin.down > 0 ? 9 : 0; for (i = 0; i < 5; i++) { A.age.p[i] = A.age.r[i] = 9; } level(S.P); level(S.V); tones(o.dark); };
  B.ink = function (S) { return S.o.dark ? { dark: BO[4], light: INK } : { dark: INK, light: BO[5] }; };

  // -- what moves by itself
  function step(o, t) {
    var dt = t - A.t, rt = R.Engine.real, rd = rt - A.real, i, q, u, S = ST, s; A.real = rt; if (!(rd > 0 && rd < 0.2)) rd = 0.016; if (dt < 0 || dt > 0.3) dt = 0; A.t = t; if (!S || !o.sweep) return;
    if (!S.busy && !A.ex && !S.over && A.F && !A.sw && !o.sweep.on) { o.dark = A.F.dark ? 1 : 0; o.rays.p = A.F.rays.p; o.rays.r = A.F.rays.r; }
    if (A.sw) { A.sw.t += rd; o.sweep.k = A.sw.k + (1 - A.sw.k) * M.min(1, A.sw.t / A.sw.sec); if (A.sw.t >= A.sw.sec) { o.dark = A.sw.to; o.sweep.on = 0; o.sweep.k = 0; o.sweep.from = ''; A.sw = null; redo(); } }
    if (o.sweep.on || A.held) redo(); A.held = !!o.sweep.on; tones(o.sweep.on && o.sweep.k > 0.5 ? o.sweep.to : o.dark);
    for (i = 0; i < A.tw.length; i++) { q = A.tw[i]; q.t += dt; u = M.min(1, q.t / q.sec); q.o[q.k] = q.a + (q.b - q.a) * q.e(u); if (u >= 1) { A.tw.splice(i--, 1); if (q.k === 'hour') { o.hour = o.hour % TAU; if (o.hour > PI) o.hour -= TAU; if (o.hour < -PI) o.hour += TAU; } if (q.end) q.end(); } }
    if (!S.busy) o.turn += dt * 0.03;
  // we walk round them so that he has the sky behind him, and not the stone
    q = o.fin; u = S.V.x - S.P.x; if (M.abs(u) > 12) A.sd = u > 0 ? 1 : -1; u = q.to !== undefined && q.to !== null ? q.to : M.max(S.mid - 42, M.min(S.mid + 42, S.V.x - 66 * (A.sd || 1))); if (!q.hold) { u = (u - q.x) * M.min(1, dt * 4.5); q.x += u; o.turn += u * 0.006; }  if (!(q.down > 0)) q.lay = M.max(-0.6, M.min(0.6, (((q.side === 'r' ? S.P.x : S.mid + 40) - q.x) / 2.5 - 45) / 150));
    for (s in A.twin) if (A.twin[s] && dt) S.kit.step(A.twin[s], dt);
    for (s in A.age) for (i = 0; i < 5; i++) A.age[s][i] = (A.age[s][i] || 0) + dt;
    for (i = 0; i < A.fly.length; i++) { q = A.fly[i]; q.t += dt; if (q.t >= q.sec) { A.age[q.side][q.i] = 0; A.fly.splice(i--, 1); sfx('stone', 1.5,0.8); sfx('clang', 1.7,0.4); chips(q.side, q.i); } }
    for (i = A.dust.length - 1; i >= 0; i--) { q = A.dust[i]; q.t += dt; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > q.f || q.t > 2) A.dust.splice(i, 1); }
    if (A.split && A.split < 3) { u = A.split; A.split += dt; if (u < 0.36 && A.split >= 0.36) { tween(o.fin, 'down', 1,1.05, function (v) { return v * v * v; }, function () { sfx('stone', 0.4,1); sfx('door_burst', 0.6,0.7); S.kit.shake(6); }); tween(o.fin, 'out', 1,1.2, function (v) { return v; }); sfx('guard_break', 0.4,0.8); } }
  }
  function redo() { [ST.P, ST.V].forEach(function (a) { if (a.rig7) a.rig7.d = -1; }); }
  function chips(s, i) { var n, q; if (!LP) return; q = slitAt(LP, s, i); for (n = 0; n < 9; n++) A.dust.push({ x: q[0], y: q[1], vx: (s === 'p' ? -1 : 1) * (10 + 60 * M.random()), vy: -70 * M.random(), t: 0, f: LP.fy, s: 1 + (n & 1) }); }
  function split(o, side) { o.fin.side = side; A.split = 0.001; tween(o.fin, 'crack', 1,0.16, out); sfx('crack', 0.5,1); ST.kit.shake(3); }
  B.split = function (S, side) { split(S.o, side); };
  // strokes of steel, sparks: ink on the white page, bone on the black one
  function tones(dark) { if (A.tone === dark) return; A.tone = dark; var b = R.Art.fx7 && R.Art.fx7.brush, T = b && b.TONE, k, i, m = dark ? [BO[5], BO[5], BO[4], BO[3], PR.stone[4], PR.stone[2]] : [INK, INK, INK, PR.stone[1], PR.stone[2], PR.stone[3]]; if (T) for (k in T) if ('SGFXNE'.indexOf(k) >= 0) for (i = 0; i < T[k].length; i++) T[k][i] = b.pack(m[M.min(5, i)]); }

  // -- where things are in the picture (as in draught_place.js)
  function scale(p) {
    var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1, o = p.o, f = o.fin, c = M.abs(M.cos(o.turn)), L, s, hw; p.raw = RAW; p.X = function (x) { return 90 + (x - RAW - 90) * z; };
    p.cxx = p.X(f.x); p.gy = p.fy - 10 * z; p.hz = p.fy - 74 * z; p.top = M.max(p.gy - FH * z, M.min(44, p.gy - 60)); p.ax = p.cxx + (25 + 7 * M.sin(o.turn)) * z; p.hw = hw = (33 + 15 * c) * M.max(1.12, z); p.low = p.fy + 340;
    L = (118 + 60 * (o.low || 0)) * f.shade; s = o.hour; p.slab = f.down > 0.02 ? slab(p) : null; p.sh = f.shade > 0.02 ? [p.cxx - hw * 0.8, p.gy, p.cxx + hw * 0.8, p.gy].concat(at(p, M.sin(s) * L, M.cos(s) * L)) : null; return p;
  }
  function at(p, X, Z) { var s = CAM / (CAM - M.min(Z, 205)); return [p.cxx + X * s * p.Z, p.hz + UP * s * p.Z]; }
  function finX(p, y, side) { var u = (y - p.top) / (p.gy - p.top); return p.ax + (p.cxx + side * p.hw - p.ax) * u; }
  function mid(p, y) { return p.ax + (p.cxx - p.ax) * (y - p.top) / (p.gy - p.top); }
  function gone(o, side) { return o.fin.down > 0.02 && o.fin.side === side; }
  function inFin(p, x, y) { if (p.o.fin.show < 0.5 || y < p.top || y > p.gy) return false; var m = mid(p, y); if (x < m ? gone(p.o, 'p') : gone(p.o, 'r')) return false; return x > finX(p, y, -1) && x < finX(p, y, 1); }
  function inShade(p, x, y) { var q = p.sh, a, b, c; if (!q) return false; a = (q[2] - q[0]) * (y - q[1]) - (q[3] - q[1]) * (x - q[0]); b = (q[4] - q[2]) * (y - q[3]) - (q[5] - q[3]) * (x - q[2]); c = (q[0] - q[4]) * (y - q[5]) - (q[1] - q[5]) * (x - q[4]); return a > 0 && b > 0 && c > 0 || a < 0 && b < 0 && c < 0; }
  // the other page on row y: [from, to]
  var RY = 1e9, RG = null, RP = null;
  function region(p, y) {
    if (RP === p && RY === y) return RG; var s = p.o.sweep, k = s.k, e, w; RP = p; RY = y; if (s.from === 'split') { w = 3 + 330 * k * k * k + k * 34 + 6 * M.sin(y * 0.05 + k * 9); e = mid(p, M.min(p.gy, y)); return (RG = [e - w, e + w]); }
    if (s.from === 'rise') { e = p.fy + 44 - k * (p.fy + 74); if (y < e) return (RG = [0,0]); w = 20 + 30 * k + (y - e) * (0.5 + 1.1 * k * k) + 5 * M.sin(y * 0.06 + p.t * 9) * (1 - k); e = p.X(s.x || 180); return (RG = [e - w * (s.dir > 0 ? 1.25 : 0.8), e + w * (s.dir > 0 ? 0.8 : 1.25)]); }
    k = k * 0.6 + k * k * (3 - 2 * k) * 0.4; e = -150 + 480 * k + (p.fy - 70 - y) * (0.55 - 1.1 * k) + 9 * M.sin(y * 0.021 + k * 6); if (!A.sw) e += 2.5 * M.sin(p.t * 23 + y * 0.09) + 2 * M.sin(p.t * 37 - y * 0.2); return (RG = s.dir > 0 ? [-9, e] : [180 - e, 190]);
  }
  function turned(p, x, y) { var q = region(p, y); return x > q[0] && x < q[1]; }
  function inPoly(q, x, y) { var c = false, i, j, n = q.length; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c; return c; }
  function darkAt(p, x, y) { var o = p.o, d; if (!p.X) scale(p); if (o.flash > 0.5) return 0; d = o.sweep.on && turned(p, x, y) ? o.sweep.to : o.dark; return d || inFin(p, x, y) || p.slab && inPoly(p.slab, x, y) || y > p.gy && inShade(p, x, y) ? 1 : 0; }
  B.page = function (x, y) { return LP ? darkAt(LP, x, y) : 0; };
  function slitRow(p, i, s) { return p.top + (p.gy - p.top) * ((s === 'r' ? 0.375 : 0.235) + 0.13 * i); }  // all of them lie one way, as the light goes: in at your edge, out at his, and never at the same height
  function slitAt(p, s, i) { var y = slitRow(p, i, s); return [finX(p, y, s === 'p' ? -1 : 1), y]; }
  B.slit = function (S, s, i) { var p = LP, q; if (!p) return [180,-150]; q = slitAt(p, s, i); return [(q[0] - 90) / p.Z + 90 + RAW, (q[1] - p.fy) / p.Z]; };

  // -- the ink of the bodies: black on the white page; on the black one, and before the stone, only their rims
  G.INKS.eclipse = function (c, l, f, s, e, w, him) {
    if (w === 'cloth') return l > 0.7 ? (f > 20 ? PR.cloth[4] : PR.cloth[2]) : l > 0.3 ? (s > 70 ? PR.cloth[3] : PR.cloth[1]) : INK;
    if (w === 'bone') return l > 0.5 ? (f < 8 ? INK : BO[5]) : l > 0.3 && s > 110 ? BO[3] : INK;
    if (w === 'gold') return PR.gold[4];
    if (w === 'steel') return NIGHT ? l > 0.3 ? BO[5] : INK : l > 0.8 ? BO[5] : l > 0.5 && s > 150 ? PR.stone[3] : INK;
    if (him) return l > 0.5 && s > 170 ? PR.steel[2] : INK;
    if (e && NIGHT && f > 60) return BO[3];
    return l > 0.62 && f > 44 ? PR.wood[5] : l > 0.44 && s > 100 ? PR.wood[4] : l > 0.3 && s > 170 ? PR.wood[3] : INK;
  };
  G.TEAR.eclipse = [40,26]; G.PLAIN.eclipse = 1;
  var EDGE = [], SAVE = new Uint8Array(304 * 240), DAY = new Uint8Array(304 * 240);
  function skin(next) {
    return function (S, K0, K) {
      var p = LP, c = CUR, b = S.box(), I = S.ix, W = S.W, D = S.d(), x0, x1, y0, y1, x, y, o, dir, n, q, X, Y, lx, ly, both, any = 0; if (!p || !c || !p.o.sweep || G.style !== 'eclipse') { NIGHT = 0; next(S, K0, K); return; }
      x0 = M.max(1, b[0] - 20); x1 = M.min(W - 2, b[2] + 20); y0 = M.max(1, b[1] - 1); y1 = M.min(S.H - 2, b[3] + 1); dir = c.a.flip ? -1 : 1; X = function (x) { lx = c.x + dir * (x - S.X0) / D; return 90 + (lx - 90) * p.Z; }; Y = function (y) { ly = c.y + (y - S.Y0) / D; return p.fy + (ly - p.fy) * p.Z; };
      both = !!p.o.sweep.on || !p.o.dark; if (both) { for (y = y0; y <= y1; y++) { o = y * W; SAVE.set(I.subarray(o + x0, o + x1 + 1), o + x0); } NIGHT = 0; next(S, K0, K); for (y = y0; y <= y1; y++) { o = y * W; DAY.set(I.subarray(o + x0, o + x1 + 1), o + x0); if (!any) for (x = x0; x <= x1; x += 3) if (I[o + x] && darkAt(p, X(x), Y(y))) { any = 1; break; } } if (any) for (y = y0; y <= y1; y++) { o = y * W; I.set(SAVE.subarray(o + x0, o + x1 + 1), o + x0); } }
      if (!both || any) {
        NIGHT = 1; next(S, K0, K); q = M.sin(p.o.hour) * dir > 0 ? -1 : 1;  // the rim is whole on the side the light comes from, broken on the other
        for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) { if (I[o] !== INK) continue; if (!I[o - W] || !I[o + q]) I[o] = G.fine[((y * 3) & 127) * 128 + ((x * 5) & 127)] > 14 ? BO[4] : INK; else if (!I[o - q] || !I[o + W]) { n = G.fine[((y + (G.beat() & 3) * 31) & 127) * 128 + (x & 127)]; if (n > 96) I[o] = BO[2]; } }
        if (both) for (y = y0; y <= y1; y++) { ly = Y(y); for (x = x0, o = y * W + x0; x <= x1; x++, o++) if ((I[o] || DAY[o]) && !darkAt(p, X(x), ly)) I[o] = DAY[o]; }
      }
      if (any && !p.o.dark && !p.o.sweep.on && c.a === ST.V) for (n = 0; n < (R.Engine.time - (A.hot || -9) < 0.2 ? 3 : 2); n++) {  // black on black by day: a whole line of bone round him
        EDGE.length = 0; for (y = y0 - 2; y <= y1 + 2; y++) { if (y < 1 || y > S.H - 2) continue; ly = Y(y); for (x = x0, o = y * W + x0; x <= x1; x++, o++) if (!I[o] && (I[o - 1] || I[o + 1] || I[o - W] || I[o + W]) && darkAt(p, X(x), ly)) EDGE.push(o); } for (o = 0; o < EDGE.length; o++) I[EDGE[o]] = BO[5];
      }
      if (c.a.veil) for (y = y0; y <= y1; y++) { ly = Y(y); for (x = x0, o = y * W + x0; x <= x1; x++, o++) if (I[o] && inFin(p, X(x), ly)) I[o] = 0; }
      S.grow(x0 + 2, M.max(1, y0 - 3), x1 - 2, M.min(S.H - 2, y1 + 3)); NIGHT = 0;
    };
  }
  if (R.Art.live7) (function (L) { B.raw = L; R.Art.live7 = function (g, a, x, y) { if (G.style === 'eclipse') CUR = { a: a, x: x, y: y }; return L.apply(this, arguments); }; })(R.Art.live7);

  // -- shadows of the bodies: their own outline, laid on the ground
  function cast(g, a, q, x, foot, y, col, k, hour, clock) {  // a the body they belong to, q the actor whose shape falls
    var up = foot - y, dx = -M.sin(hour) * k, dy = -M.cos(hour) * k * 0.36; if (M.abs(dy) < 0.05) dy = dy < 0 ? -0.05 : 0.05; g.save(); g.translate(M.round(x - dx * up), foot + 1 - dy * up); g.transform(1,0, dx, dy, 0,0); CUR = { a: a, x: x, y: y }; B.raw(g, q, 0,0, clock, 1, col); g.restore();
  }
  function grey(p) { return p.hue === 'sun' ? PR.stone[3] : p.m[2]; }
  function shadows(g, p) {
    var o = p.o, S = ST, i, a, q, s, d, x, foot, n; if (!S || !S.st || G.rush.k > 0 || o.flash > 0.5) return;
    for (i = 0; i < 2; i++) {
      s = i ? 'p' : 'r'; a = i ? S.P : S.V; q = A.twin[s] || a; if (!(o.shade[s] > 0) || a.hidden && q === a || !q.def || !q.def.hd || q.hidden) continue; if (q !== a) q.deep = q.deep === undefined ? a.deep || 0 : q.deep; if (q.y > 0 && q.sink && !(q.deep > 0)) continue;
      x = q.x - RAW; foot = p.fy + (q.deep || 0); d = darkAt(p, 90 + (x - 90) * p.Z, p.fy + 4) && (o.dark || o.sweep.on); n = d ? grey(p) : p.m[0]; cast(g, q === a ? a : q, q, x, foot, p.fy + q.y, n, (1.1 + 1.7 * (o.low || 0)) * o.shade[s], o.hour, S.st.clock);
    }
  }
  B.shade = function (g, S, q, x, y, col) { cast(g, q, q, x, y, y, col === undefined ? S.o.dark ? grey(LP) : INK : col, 1.1 + 1.7 * (S.o.low || 0), S.o.hour, S.st.clock); };

  // -- drawing
  function poly(g, c, p, tear) {
    var n = p.length >> 1, a = 1e9, b = -1e9, y, i, j, xs, u, v; g.fillStyle = R.Pal.hex[c]; for (i = 0; i < n; i++) { a = M.min(a, p[i * 2 + 1]); b = M.max(b, p[i * 2 + 1]); }
    for (y = M.max(0, M.floor(a)); y <= M.min(560, b); y++) { xs = []; for (i = 0, j = n - 1; i < n; j = i++) if ((p[i * 2 + 1] > y + 0.5) !== (p[j * 2 + 1] > y + 0.5)) xs.push(p[i * 2] + (y + 0.5 - p[i * 2 + 1]) / (p[j * 2 + 1] - p[i * 2 + 1]) * (p[j * 2] - p[i * 2])); xs.sort(function (q, r) { return q - r; }); for (i = 0; i + 1 < xs.length; i += 2) { u = xs[i]; v = xs[i + 1]; if (tear) { u += (h(y >> 1, tear, 11) - 0.5) * 3; v += (h(y >> 1, tear, 12) - 0.5) * 3; } u = M.round(u); g.fillRect(u, y, M.max(1, M.round(v) - u), 1); } }
  }
  B.poly = poly;
  var SW = 512, place = G.place({
    id: 'sundial', bounds: [-60,420], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return p.o.dark ? [m[0], m[1], m[0], m[2], m[5], m[6]] : [m[6], m[5], m[6], m[4], m[0], m[0]]; },
    build: function (K) {
      return {
  // the stone of the dial: chisel marks and trodden places
        stone: K.sheets(SW, 200, function (x, y, v) { var f = K.fl(x + v * 23, y), s = K.st(x * 2 + v * 9, y * 3), b = K.big(x, y * 2.4,26); if (s > 0.95 && f > 0.4) return 0; if (b > 0.66 && s > 0.5) return 4; return b > 0.5 && f > 0.62 ? 5 : s > 0.88 ? 4 : -1; }),
        stoneN: K.sheets(SW, 200, function (x, y, v) { var f = K.fl(x + v * 23, y), s = K.st(x * 2 + v * 9, y * 3), b = K.big(x, y * 2.4,26); if (s > 0.955 && f > 0.4) return 3; if (b > 0.62 && s > 0.6) return 1; return s > 0.9 ? 2 : -1; })
      };
    },
    back: function (p) {
      var sc = R.Scenes.nfight; if (sc && sc.stage && sc.stage.o === p.o && sc.kneel && !sc.choosing) { fall = fall || sc.floors[1]; fall += (R.Engine.H - 104 - fall) * 0.1; sc.floors[0] = sc.floors[1] = M.round(fall); } else fall = 0;      // while he kneels the two stay low in the picture; up only when the cards come
      if (!p.o.fin) return; if (!p.hue) { p.hue = 'sun'; p.m = G.stain.HUES.sun; } LP = scale(p); step(p.o, p.t); LP = scale(p); page(p, p.o.dark); if (!p.o.sweep.on) return; var g = p.g, y, H0 = 700, d, w, j, e, n, b, s, q;
      RP = null; g.save(); g.beginPath(); for (y = -4; y < H0; y += 4) g.lineTo(M.round(region(p, y)[0] + (h(y, p.v, 13) - 0.5) * 3), y); for (y = H0; y > -5; y -= 4) g.lineTo(M.round(region(p, y)[1] + (h(y, p.v, 14) - 0.5) * 3), y); g.closePath(); g.clip(); page(p, p.o.sweep.to); g.restore();
  // the leaf itself: its back is grey (that of a cloak brown), with dry strokes across, and its fold is the blackest line there is
      s = p.o.sweep; b = s.from === 'rise'; w = b ? 7 : A.sw ? 7 + 30 * M.sin(PI * s.k) : 13; for (y = 0; y < H0 && y < p.low; y++) for (d = -1; d < 2; d += 2) {
        if (!s.from && d !== s.dir) continue; q = region(p, y); if (q[1] <= q[0]) continue; e = d > 0 ? q[1] : q[0]; if (e < -40 || e > 220) continue; n = w * (0.55 + 0.45 * M.sin(y * 0.013 + 1.2)) + 3 * h(y >> 1, p.v, 15); fill(g, b ? PR.wood[h(y >> 1, p.v, 16) > 0.35 ? 2 : 3] : p.m[h(y >> 1, p.v, 16) > 0.35 ? 4 : 5], d > 0 ? e : e - n, y, n, 1);
        if (!b && h(y >> 1,3,17) > 0.45) { j = n * h(y >> 1, p.v, 18); fill(g, p.m[2], d > 0 ? e + j : e - j - 6, y, 3 + 7 * h(y, 4,19), 1); } fill(g, p.m[0], d > 0 ? e - 1 : e - 2, y, 3,1); if (!b) fill(g, p.m[s.to ? 0 : 3], d > 0 ? e + n : e - n - 2, y, 2,1); if (s.to) fill(g, p.m[6], e - d * 3, y, 1,1);
      }
      if (b) { y = p.fy + 44 - s.k * (p.fy + 74); q = region(p, y + 1); for (j = q[0]; j < q[1]; j++) { e = 5 * M.sin((j - q[0]) / (q[1] - q[0]) * PI) + 6 * h(j >> 2,5,20) * h(j, p.v, 20); fill(g, p.m[s.to ? 0 : 6], j, y - 3,1,6); fill(g, PR.wood[h(j >> 2, p.v, 21) > 0.5 ? 3 : 2], j, y + e - 6,1,4 + 3 * h(j >> 1,6,21)); fill(g, p.m[0], j, y + e - 7,1,1); } }
    },
    floor: function () {},
    front: function (p) { if (p.o.fin && LP) { if (!p.hue) p.m = G.stain.HUES[p.o.dark && G.stain.HUES.sunN ? 'sunN' : 'sun']; flight(p); } }
  });
  function tile(g, s, x, y) { x = -G.kit.md(x, SW); for (; x < 180; x += SW) g.drawImage(s, M.round(x), M.round(y)); }
  function page(p, dark) {
    if (p.hue === 'sun') p.m = G.stain.HUES[dark && G.stain.HUES.sunN ? 'sunN' : 'sun']; var g = p.g, o = p.o, m = p.m; if (o.flash > 0.5) { fill(g, m[6], 0,0,180,700); return; }
    fill(g, m[dark ? 0 : 6], 0,0,180,700); fan(p, dark);
    if (!o.bare) { if (dark) stars(p); else birds(p); if (o.low > 0) evening(p, dark); stones(p, dark); ground(p, dark); } beams(p, dark); shade(p, dark); if (o.fin.show > 0) fin(p, dark); if (p.slab) fallen(p, dark); chipsDraw(p, dark);
  }
  // light, not weather: a few long dry strokes, a fan away from where it comes from. They go round with the hour
  function fan(p, dark) {
    var i, j, k, x, y, u, a = p.o.hour + p.o.turn * 0.4, X = 90 - 230 * M.sin(a), Y = -150 - 50 * M.cos(a), hz = p.fy - 40, w, n, c; for (i = 0; i < 13; i++) {
      x = -60 + 300 * (i + h(i, 1,7)) / 13; n = 0.34 + 0.4 * h(i, 2,7); c = p.m[dark ? 1 + (i & 1) : i % 4 ? 5 : 4]; w = 1 + (i % 4 ? 4 : 2) * h(i, 3,7); for (j = 0; j < 46; j++) { u = n + (0.16 + 0.26 * h(i, 4,7)) * j / 46; y = Y + (hz - Y) * u; if (y < 0) continue; for (k = 0; k < w; k++) if (h(j >> 1, i * 9 + k, 8 + p.v) > 0.24 + 0.4 * M.abs(j / 23 - 1)) fill(p.g, c, X + (x - X) * u + k * 1.5, y, 1.5,4); }
    }
  }
  function stars(p) { var i, x, y, n = M.round(34 * (p.o.stars === undefined ? 1 : p.o.stars)), K = p.K; for (i = 0; i < n; i++) { x = K.md(h(i, 1,31) * 300 - p.o.turn * 95 - p.cx * 0.1,300) - 40; y = h(i, 2,31) * (p.fy - 60); if (h(i, p.v, 32) < 0.12) continue; fill(p.g, p.m[i % 4 ? 4 : 6], x, y, 1, i % 5 ? 1 : 3); if (i % 5 === 0) fill(p.g, p.m[6], x - 1, y + 1,3,1); } }
  function birds(p) { var i, t = p.t, a, x, y, w, s; for (i = 0; i < 7; i++) { a = t * (0.35 + 0.04 * i) + i * 2.1 + p.o.turn; s = M.cos(a); x = p.ax + M.sin(a) * (38 + i * 9); y = p.top + 26 + i * 7 + s * 9; w = M.sin(t * 9 + i * 2) > 0 ? 1 : -1; if (s < -0.2 && inFin(p, x, y)) continue; fill(p.g, p.m[0], x, y, 1,1); fill(p.g, p.m[0], x - 2, y - w, 2,1); fill(p.g, p.m[0], x + 1, y - w, 2,1); if (s > 0.3) { fill(p.g, p.m[0], x - 4, y - w * 2,2,1); fill(p.g, p.m[0], x + 3, y - w * 2,2,1); } } }
  function evening(p, dark) { var y, k = p.o.low, e = p.fy - 40 * p.Z, n, x; for (y = 0; y < 150; y++) { if (h(y, 1,34) > k * (1.1 - y / 170)) continue; for (n = 0; n < 3; n++) { x = h(y, n, 35) * 240 - 60; fill(p.g, p.m[dark ? 2 : y < 40 ? 3 : 4], x, e - y, 30 + 70 * h(y, n, 36), 1); } } }
  // tall stones far off on the rim, one for each hour: they go by when we walk round
  function stones(p, dark) {
    var g = p.g, m = p.m, i, a, X, Z0, q, s, w, hh, y, j, Z = p.Z, k; for (i = 0; i < 24; i++) {
      a = i / 24 * TAU + p.o.turn; Z0 = M.cos(a) * RIM; if (Z0 > -40) continue; X = M.sin(a) * RIM; q = at(p, X, Z0); s = CAM / (CAM - Z0) * Z; w = (i % 3 ? 7 : 12) * s; hh = (i % 3 ? 24 : 58) * s * (0.75 + 0.5 * h(i, 1,41)); if (q[0] < -20 || q[0] > 200) continue;
      for (y = 0; y < hh; y++) { j = (h(y >> 1, i, 42 + p.v) - 0.5) * 1.6; k = w * (0.7 + 0.3 * y / hh); if (y < 3 && i % 3 === 0) k *= 0.6; fill(g, m[dark ? 1 : h(y >> 1, i, 43) > 0.75 ? 3 : 4], q[0] - k / 2 + j, q[1] - hh + y, k, 1); if (dark) { if (h(y >> 1, i, 44) > 0.25) fill(g, m[3], q[0] - k / 2 + j, q[1] - hh + y, 1,1); } else if (h(y >> 1, i, 44) > 0.3) fill(g, m[2], q[0] + k / 2 + j - 1, q[1] - hh + y, 1.6,1); } }
  }
  function ground(p, dark) {
    var g = p.g, m = p.m, o = p.o, Z = p.Z, x, a, i, j, q, r, w, s, top = at(p, 0, -RIM)[1], n, c, e; fill(g, m[dark ? 0 : 6], 0, top + 1,180,700);
    g.save(); g.beginPath(); g.rect(0, M.round(top), 180,700); g.clip(); tile(g, (dark ? p.q.stoneN : p.q.stone)[p.v].get(p.hue), p.cx * Z + o.turn * 150, top); tile(g, (dark ? p.q.stoneN : p.q.stone)[(p.v + 1) % 3].get(p.hue), p.cx * Z + o.turn * 150 + 60, top + 200); g.restore();
    for (x = 0; x < 180; x += 2) { s = (x - p.cxx) / Z / 0.55; if (M.abs(s) > RIM) continue; a = M.sqrt(RIM * RIM - s * s); q = at(p, 0, -a)[1] - 0; e = h(x >> 1, p.v, 46) * 1.4; fill(g, m[dark ? 5 : 0], x, q - e, 2, dark ? 1 : 2 + e); if (h(x >> 1,2,47) > 0.4) fill(g, m[dark ? 2 : 3], x, q + 3,2,2 + 4 * h(x >> 1, p.v, 48)); }
  // cut hour lines, broad towards us
    for (i = 0; i < 24; i++) {
      a = i / 24 * TAU + o.turn; s = M.sin(a); c = M.cos(a); n = i % 2 === 0;
      for (j = 0; j < 22; j++) { r = (n ? 58 : 84) + j * (n ? 6.2 : 4.6); if (c * r > 175) break; q = at(p, s * r, c * r); if (q[0] < -20 || q[0] > 200) continue; e = CAM / (CAM - c * r) * Z; w = (n ? 2.4 : 1.1) * e; if (h(j, i, 49) < 0.1) continue; line(g, m[dark ? (n ? 4 : 3) : 0], q, at(p, s * (r + (n ? 6.4 : 4.8)), c * (r + (n ? 6.4 : 4.8))), w * (0.75 + 0.5 * h(j, i, 50)), M.abs(s) > 0.7); }
      if (n) for (j = 0; j < 1 + (i / 2 & 3); j++) { r = 178; e = (j - (i / 2 & 3) / 2) * 0.05 + 0.13; if (M.cos(a + e) * r < 178) line(g, m[dark ? 3 : 0], at(p, M.sin(a + e) * 164, M.cos(a + e) * 164), at(p, M.sin(a + e) * 186, M.cos(a + e) * 186), 2 * Z, M.abs(s) > 0.7); }  // the number of the hour
    }
    for (i = 0; i < 90; i++) { a = i / 90 * TAU + o.turn; if (h(i, 5,51) < 0.16) continue; q = at(p, M.sin(a) * 56, M.cos(a) * 56); w = CAM / (CAM - M.cos(a) * 56) * Z; fill(g, m[dark ? 3 : 0], q[0] - 2 * w, q[1], 4 * w, 1.1 * w); }
    for (i = 0; i < 150; i++) { a = (i / 150 - 0.5) * 2.3; if (h(i, 6,51) < 0.24) continue; q = at(p, M.sin(a) * 124, M.cos(a) * 124); if (q[0] < -6 || q[0] > 186) continue; line(g, m[dark ? 2 : 3], q, at(p, M.sin(a + 0.013) * 124, M.cos(a + 0.013) * 124), 1.4 * Z, true); }
  }
  function line(g, c, a, b, w, flat) { var dx = b[0] - a[0], dy = b[1] - a[1], n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i, st = M.abs(dy) > M.abs(dx); if (n > 80) n = 80; w = M.max(1, M.round(flat && !st ? w * 0.6 : w)); for (i = 0; i < n; i++) fill(g, c, a[0] + dx * i / n - (st ? w / 2 : 0), a[1] + dy * i / n - (st ? 0 : w / 2), st ? w : 1, st ? M.max(1, M.abs(dy) / n + 0.5) : w); }
  // each ray's beam lies on the ground: an hour line grown broad. Left yours, right his
  function beams(p, dark) {
    var o = p.o, s, i, k, d, a, c, q, u, m = p.m; if (o.bare || o.fin.show < 0.5) return; for (s in o.rays) for (d = s === 'p' ? -1 : 1, i = 0; i < 5; i++) { if (i >= shown(o, s)) break; k = out(M.min(1, A.age[s][i] / 0.3)) * (lost(o, s, i) ? 0 : 1); if (!k) continue; a = d * (1.42 - i * 0.235); c = dark ? 6 : 0; q = [];
      u = 0.034; [[74, -u], [74 + 112 * k, -u * 1.5], [74 + 118 * k, 0], [74 + 108 * k, u * 1.5], [74, u]].forEach(function (z) { var t = at(p, M.sin(a + z[1]) * z[0], M.min(150, M.cos(a + z[1]) * z[0])); q.push(t[0], t[1]); }); poly(p.g, m[c], q, i * 7 + d + 20 + p.v * 50); }
  }
  function lost(o, s, i) { return o.fin.out > 0 && s !== o.fin.side && i >= o.rays[s] - M.ceil(o.fin.out * o.rays[s]); }  // the stone closes over the slits of him who has lost, from the last to the first
  function shown(o, s) { var n = o.rays[s], i; for (i = 0; i < A.fly.length; i++) if (A.fly[i].side === s && A.fly[i].i < n) n = A.fly[i].i; return n; }
  function shade(p, dark) {
    var q = p.sh, g = p.g, m = p.m, i, y, a, b; if (!q) return; if (!dark) { poly(g, m[0], q, 3 + p.v); beamsIn(p); return; }
    a = M.min(q[1], q[5]); b = M.max(q[1], q[5]); g.save(); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.lineTo(q[4], q[5]); g.closePath(); g.clip(); for (y = M.floor(a); y < b; y++) for (i = 0; i < 4; i++) if (h(y, i, 61 + p.v) > 0.3) fill(g, m[i & 1 ? 2 : 1], -20 + h(y >> 1, i, 62) * 180, y, 30 + 50 * h(y, i, 63), 1); g.restore(); line(g, m[4], [q[0], q[1]], [q[4], q[5]], 1); line(g, m[3], [q[2], q[3]], [q[4], q[5]], 1);
  }
  function beamsIn(p) { var g = p.g, q = p.sh; g.save(); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.lineTo(q[4], q[5]); g.closePath(); g.clip(); beams(p, 1); g.restore(); }  // white where they cross the shadow

  // -- the fin
  function fin(p, dark) {
    var o = p.o, f = o.fin, g = p.g, m = p.m, y, xl, xr, c, T = M.floor(p.top), Bt = M.round(p.gy), hh = Bt - T, j, a, b, s, gp, L = gone(o, 'p'), Rr = gone(o, 'r'), ridge, e; if (f.show < 1) T = Bt - M.round(hh * f.show);
    for (y = T; y <= Bt; y++) {
      e = M.min(1, (y - p.top) / 34); j = e * ((h(y >> 1, p.v, 64) - 0.5) * 1.6 + (h(y >> 3,1,65) - 0.5) * 3); s = e * ((h(y >> 1, p.v, 66) - 0.5) * 1.6 + (h(y >> 3,2,65) - 0.5) * 3); xl = finX(p, y, -1) + j; xr = finX(p, y, 1) + s; c = mid(p, y) + (h(y >> 2,3,65) - 0.5) * 5; gp = f.crack * (2 + 3 * h(y >> 2,4,65) + 3 * (hh ? (Bt - y) / hh : 0)); a = L ? c + gp / 2 : xl; b = Rr ? c - gp / 2 : xr; e = y - T; if (e < 26) { if (!L) a -= (26 - e) * 0.22; b -= e < 9 ? (9 - e) * 0.9 : 0; } if (b <= a) { if (y < T + 8 && !L && !Rr) fill(g, m[0], p.ax, y, 1,1); continue; }
      fill(g, m[0], a, y, b - a, 1); ridge = c + (xr - c) * (0.25 + 0.3 * M.sin(o.turn));
      if (!Rr && h(y >> 1, p.v, 67) > 0.25) { e = xr - ridge; fill(g, m[dark ? 1 : 2], ridge, y, 1 + e * 0.5 * h(y >> 1,6,67), 1); if ((y + p.v) % 5 === 0 && e > 6) fill(g, m[dark ? 2 : 3], ridge + e * 0.3 * h(y, 7,67), y, e * 0.55,1); }
      if (!L && h(y >> 2,8,67) > 0.72) fill(g, m[1], xl + 3, y, (c - xl) * 0.6 * h(y >> 1,9,67), 1);
      if (dark) { if (h(y >> 1, p.v, 68) > 0.12) fill(g, m[h(y >> 2,1,69) > 0.3 ? 6 : 4], a - 1, y, 2,1); if (h(y >> 1, p.v, 70) > 0.2) fill(g, m[h(y >> 2,1,71) > 0.5 ? 5 : 3], b - 1, y, 2,1); } else if (h(y >> 1, p.v, 72) > 0.93) fill(g, m[6], a + 1 + 3 * h(y, 1,72), y, 2,1);
      if (f.crack > 0.05 && !L && !Rr) fill(g, m[6], c - gp / 2, y, gp, 1);
    }
  // the foot: broken stone round it
    for (j = 0; j < 13; j++) { a = p.cxx + (h(j, 1,73) - 0.5) * p.hw * 2.5; b = (2 + 5 * h(j, 2,73)) * p.Z; for (y = 0; y < b; y++) fill(g, m[dark && y === 0 ? 4 : 0], a - (b - 0) * 0.7 + y * 0.2, Bt - b + y + 3 * p.Z, b * 1.4 - y * 0.2 + h(y, j, 74), 1); }
    ['p', 'r'].forEach(function (s2) { if (!gone(o, s2)) for (var i = 0; i < 5; i++) slit(p, s2, i, dark, i < shown(o, s2) && !lost(o, s2, i) ? A.age[s2][i] : -1); });
  }
  function slit(p, s, i, dark, age) {
    var d = s === 'p' ? -1 : 1, y = slitRow(p, i, s), x, w, j, k, n, g = p.g, m = p.m, th, e = p.Z > 1.4 ? 1.25 : 1, yy; w = M.abs(finX(p, y, d) - mid(p, y)) * 0.8; /* a black spine stays between yours and his: they can be counted */ if (age < 0) { for (j = 0; j < 4; j++) fill(g, m[dark ? 3 : 4], finX(p, y, d) - d * (1 + j), y - d * j * 0.6,1,1); return; }  // where the next will be: a scratch
    k = out(M.min(1, age / 0.16)); n = w * k + 2; for (j = -3; j < n; j++) { yy = y - d * j * 0.56; x = finX(p, y, d) - d * j; th = (age < 0.12 ? 12 : 7.5) * e * (j < 2 ? 1.15 : 1 - 0.7 * j / w) + 1.6 * h(j >> 1, i, 75 + p.v); fill(g, m[6], x, yy - th / 2,1, M.max(1.4, th)); if (!dark && j > 1 && h(j, i, 76) > 0.6) fill(g, m[4], x, yy + th / 2,1,1); }
    x = finX(p, y, d); n = age < 0.25 ? 60 * (1 - age / 0.25) : 0; for (j = 0; j < 3; j++) { th = (j - 1) * 2.4; w = (dark ? 9 + 17 * h(j + p.v * 9, i, 77) : 0) + n * h(j, i, 78); if (w > 1) line(g, m[dark ? (j & 1 ? 4 : 6) : 0], [x + d * 5, y + d * 3 + th * 0.9], [x + d * (5 + w), y + d * 3 + th * 0.9 + d * w * (0.56 + d * th * 0.055)], j === 1 ? 2 : 1); }  // the light that comes out of it: seen at night, and for a moment by day
  }
  // the half that comes down: it goes over like a door, and lies on the dial with its five slits still lit
  function tip(p, x, y) {
    var f = p.o.fin, k = f.down, v = (p.gy - y) / p.Z, l = f.lay || 0, a = k * 1.555, r = (p.gy - y) / (p.gy - p.top) * 150 * M.sin(a), q = at(p, (x - p.cxx) / p.Z * (1 + 0.8 * k) + M.sin(l) * r, M.cos(l) * r), s = CAM / (CAM - M.cos(l) * r); return [q[0], q[1] - (v * M.cos(a) + 3 * k) * s * p.Z + (p.gy - at(p, 0,0)[1]) * (1 - k)];
  }
  function slab(p) { var d = p.o.fin.side === 'p' ? -1 : 1, b = []; [[p.ax, p.top], [mid(p, p.top + 60) + d * 3, p.top + 60], [mid(p, p.gy - 50) - d * 2, p.gy - 50], [p.cxx, p.gy], [p.cxx + d * p.hw, p.gy]].forEach(function (z) { z = tip(p, z[0], z[1]); b.push(z[0], z[1]); }); return b; }
  function fallen(p, dark) {
    var o = p.o, s = o.fin.side, d = s === 'p' ? -1 : 1, q = p.slab, i, y, x, w, g = p.g, m = p.m, k = o.fin.down, z, l = M.sin(o.fin.lay || 0); if (k < 0.97) { z = []; for (i = 0; i < 5; i++) { x = [0,60,125,170,170][i] / 170; w = (1 - x) * 150 * M.min(1,0.2 + k); y = at(p, (i < 4 ? 0 : d * p.hw / p.Z) + l * w, M.cos(o.fin.lay || 0) * w); z.push(y[0] + (i === 1 ? d * 9 : 0), y[1]); } poly(g, m[dark ? 2 : 0], z, 5); }  // its shadow is there before it
    poly(g, m[0], q, 9); for (i = 0; i < 5; i++) line(g, m[dark ? (i === 3 ? 3 : 6) : 3], [q[i * 2], q[i * 2 + 1]], [q[(i * 2 + 2) % 10], q[(i * 2 + 3) % 10]], 1);
    for (i = 0; i < o.rays[s] && i < 5; i++) { y = slitRow(p, i, s); x = finX(p, y, d); w = (x - mid(p, y)) * 0.8; poly(g, m[6], [].concat(tip(p, x + d * 2, y - 6), tip(p, x + d * 2, y + 6), tip(p, x - w, y - d * w * 0.56 + 2), tip(p, x - w, y - d * w * 0.56 - 2)), 0); }
  }
  function chipsDraw(p, dark) { var i, q; for (i = 0; i < A.dust.length; i++) { q = A.dust[i]; fill(p.g, p.m[dark ? 5 : 0], q.x, q.y, q.s, q.s); } }
  // a ray on its way: a long torn stroke that goes round, never straight. This layer is that of the bodies
  function flight(p) {
    var i, q, u, j, t, x0, y0, x1, y1, xm, ym, d, a, b, w, x, y, n, g = p.g, Z = LP.Z, m = p.m, dark = p.o.dark; for (i = 0; i < A.fly.length; i++) {
      q = A.fly[i]; if (!(q.t > 0)) continue; t = slitAt(LP, q.side, q.i); d = q.side === 'p' ? -1 : 1; x0 = q.x - RAW; y0 = p.fy + q.y; x1 = 90 + (t[0] - 90) / Z; y1 = p.fy + (t[1] - p.fy) / Z; xm = (x0 + x1) / 2 + d * 78; ym = (y0 + y1) / 2 - 8; u = q.t / q.sec; u = 0.12 + 0.88 * u;
      for (n = 0; n < 2; n++) for (j = 0; j < 90; j++) { t = u - 0.42 * j / 90; if (t < 0) continue; a = 1 - t; x = a * a * x0 + 2 * a * t * xm + t * t * x1; y = a * a * y0 + 2 * a * t * ym + t * t * y1; w = (j < 7 ? 1.4 + j * 0.62 : 5.6 * (1 - (j - 7) / 84)) * (0.75 + 0.5 * h(j >> 1, p.v, 81)) / M.sqrt(Z) * M.min(1,0.35 + u); if (n === 0) { if (!dark) fill(g, m[0], x - w / 2 - 1.3, y - w / 2 - 1.3, w + 2.6, w + 2.6); } else if (h(j >> 1, p.v, 82) > 0.1 + j * 0.005) { if (!dark) { if (!darkAt(p, 90 + (x - 90) * Z, p.fy + (y - p.fy) * Z)) continue; w *= 0.55; } fill(g, m[6], x - w / 2, y - w / 2, w, w); } }
    }
  }
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(a, g, t, cam, op); if (LP && LP.g === g) { scale(LP); shadows(g, LP); } }; return a; }

  // -- his things by themselves
  // one slanted, broken sail of stone: its long side in front, a steep one behind, a bite out of its top
  B.plate = function (g, x, y, hh, w, ang) {
    var m = LP ? LP.m : G.stain.HUES.sun, d = room() && room().dark, c = M.cos(ang || 0), s = M.sin(ang || 0), i, u, a, b, X, Y, k = w < 0 ? -1 : 1, W = M.abs(w), e; function put(col, p, q) { if (q > p) fill(g, col, k > 0 ? X + p : X - q, Y, q - p, 1); }
    for (i = 0; i < hh; i++) { u = i / hh; e = (h(i >> 1,3,83) - 0.5) * 1.6; b = W * (0.36 + 0.06 * u) + e - (u < 0.1 ? (0.1 - u) * W * 1.6 : 0); a = W * (0.3 - 0.9 * u) + e * 0.6 + (u > 0.26 && u < 0.34 ? 3 : 0); X = x + (hh - i) * s; Y = y - (hh - i) * c; put(m[0], a, b); if (h(i >> 1,4,84) > 0.4) put(m[2], b - W * 0.2, b - W * 0.2 + 2); if (d) { put(m[5], a, a + 1); put(m[4], b - 1, b); } if (u > 0.5 && room().scarf !== 0) put(PR.cloth[3], a + 3, a + 4.6); }
  };
  // the fifth ray by night: he whom you hit gives it. A shaft of white goes out of his chest into the stone, both look at it, and it splits
  B.gift = function* (S, W, Z) {
    var k = S.kit, o = S.o, f = o.fin, w = W === S.P ? 'p' : 'r', q = { k: 0, w: 1 }, d = W.x < Z.x ? 1 : -1, i, E = R.Engine;
    S.fx.front.push(function (g, ox, fy) { if (!(q.k > 0) || !(q.w > 0)) return; var t = B.slit(S, w, 4), x0 = W.x - ox, y0 = fy + W.y - (w === 'p' ? 19 : 28), x1 = t[0] - ox, y1 = fy + t[1], n = 70, i, u, c; for (i = 0; i < n * q.k; i++) { u = i / n; c = (2 + 9 * M.sin(PI * M.min(1, u * 0.8 + 0.15))) * q.w * (0.75 + 0.5 * h(i >> 1, LP.v, 88)); fill(g, BO[5], x0 + (x1 - x0) * u - 1.5, y0 + (y1 - y0) * u - 26 * M.sin(u * PI) - c / 2,4, c); } });
    [W, Z].forEach(function (a) { k.halt(a); a.y = 0; a.land = ''; level(a); a.haste = 1; }); f.to = 180; H.near(S, 1, (W.x + Z.x + S.mid) / 3); i = S.settle; S.settle = (function (z) { return function* () { S.settle = z; }; })(i); W.flip = d < 0; Z.flip = d > 0; if (/slam|tumble|crouch|flung|launch|kneel|star|undone/.test(W.clip)) { k.play(W, 'rise', 0.3); yield 0.3; } k.play(Z, 'stand'); k.play(W, 'sy_gift', 0.24,0,1); sfx('string', 0.5,0.7); yield 0.34;
    sfx('eclipse', 1.4,0.7); sfx('lamp_on', 0.6,0.8); E.tween(q, 'k', 1,0.2, 'in'); yield 0.2; o.rays[w] = 5; A.age[w][4] = 0; sfx('stone', 1.4,0.9); sfx('clang', 0.8,0.5); k.shake(3); W.flip = f.x < W.x; Z.flip = f.x < Z.x; yield 0.4; E.tween(q, 'w', 0,0.3); split(o, w);
    if (w === 'p') { yield 0.36; B.flip(S, 0.7,1,0, 'split'); k.play(Z, 'stagger', 0.6); k.go(Z, Z.x + d * 16,0.6, k.eOut); Z.flip = d > 0; W.flip = d < 0; yield 1.1; k.play(W, 'stand'); yield 0.2; return; }
    yield 0.62; k.play(Z, 'land', 0.2,0,1); k.go(Z, Z.x + d * 6,0.5); yield 0.3; k.play(Z, 'guard', 0.2,0,2); yield 0.44; k.play(Z, 'slam', 0.2,1,4); k.go(Z, Z.x + d * 16,0.3, k.eOut); k.shake(9); k.kick(0,8); for (i = 0; i < 5; i++) k.puff(Z.x - 40 + i * 18, i & 1 ? 40 : -40, true); H.stone(S, Z.x, -4,18, d); yield 0.5;  // its shadow was over you before it was
  };

  // -- the room
  F.room('sundial', { phrases: false, ink: 'eclipse', name: 'THE ECLIPSE', arena: arena, who: R.Rig7.BODY.sundial ? 'sundial' : 'r1', span: [90,270], mid: 180, music: 'room_sundial',
    options: function () { return { dark: 0, sweep: { k: 0, dir: 1, on: 0, to: 0, from: '' }, turn: 0.35, hour: HOURS[0], rays: { p: 0, r: 0 }, flash: 0, fin: { crack: 0, down: 0, out: 0, x: 146, side: 'p', auto: 1, show: 1, shade: 1 }, stars: 1, low: 0, shade: { p: 1, r: 1 }, bare: 0, ring: 1, plate: 1, scarf: 1 }; },
    text: {
      says: '"STAND WHERE YOU LIKE. IT GETS DARK."',
      break: { act: 'BRING THE STONE DOWN ON HIM.', after: ['THERE IS NO SHADE LEFT.', 'NOT FOR HIM. NOT FOR YOU.'] },
      letup: { act: 'LET YOUR SHADOW FALL ON HIM.', after: ['YOU WAIT WITH HIM UNTIL EVENING.', 'THEN IT IS DARK FOR BOTH OF YOU.'] },
      betray: { act: 'GIVE HIM SHADE. STEP ASIDE.', after: ['HE LEANED INTO IT.', 'IT WAS ONLY YOUR CLOAK.'] } } });
  F.on('sundial', {
    floors: function (L, HH) { return [L.y - 27, M.min(HH - 52, L.y + 26)]; },
    start: function (S, F0) {
      var o = S.o; fresh(); ST = S; A.F = F0; o.dark = F0.dark ? 1 : 0; o.rays.p = F0.rays.p; o.rays.r = F0.rays.r; B.now(S); if (!S.st) return; R.NightSets.place(S, S.mid, 33); if (R.Rig7.skin && !R.Rig7.skin.sundial) { R.Rig7.skin = skin(R.Rig7.skin); R.Rig7.skin.sundial = true; }
    },
    before: function (S, F0, r) { var o = S.o, w = r.was || F0; o.dark = w.dark ? 1 : 0; o.rays.p = w.rays.p; o.rays.r = w.rays.r; A.ex = true; A.led = false; A.did = A.sent = false; A.need = r.ev.indexOf('flip') >= 0 ? F0.dark ? 1 : 0 : null; A.side = r.ray ? r.ray.side : null; },
    hit: function (S, F0, r) {
      var o = S.o, s, a; if (r.ray) { s = r.ray.side; o.rays.p = F0.rays.p; o.rays.r = F0.rays.r; A.led = true; a = r.ray.dark ? s === 'p' ? S.P : S.V : s === 'p' ? S.V : S.P; A.hot = R.Engine.time; if (r.ray.dark && F0.rays[s] >= 5) o.rays[s] = 4; else if (!A.sent) B.ray(S, s, a.x, a.y - 27); }
      if (r.ev.indexOf('flip') >= 0) B.flip(S, 0.2, r.won === 'r' ? -1 : 1); if (r.ray && !r.ray.dark && F0.rays[r.ray.side] >= 5 && o.fin.auto) { tween(A, 'late', 1,0.42, null, function () { split(o, r.ray.side); }); }
    },
    turn: function (S, F0) { var o = S.o; A.ex = false; A.n++; A.twin.p = A.twin.r = null; [S.P, S.V].forEach(function (a) { if (a.deep) a.y = 0; level(a); }); o.fin.to = null; o.fin.hold = 0; o.scarf = 1; if (!A.sw) { o.dark = F0.dark ? 1 : 0; o.sweep.on = 0; o.sweep.from = ''; } o.shade.p = o.shade.r = 1; o.ring = 1; o.plate = 1; o.flash = 0; B.hand(S, HOURS[A.n % HOURS.length], 0.7); B.round(S, 0.42,0.9); }
  });

  // -- the upper row: five slits each, and between them the page itself, white or black, with the fin on it
  (function () {
    var q = R.NightRooms && R.NightRooms.of && R.NightRooms.of({ room: 'sundial' }); if (!q) return; q.top = function (g, f, y, sc, U) {
      var S = R.Soot, i, k, on, u = (R.Engine.real * 4 | 0) & 1; R.NightRooms.row(g, f, y, sc, U); for (k = 0; k < 2; k++) for (i = 0; i < 5; i++) { on = i < (k ? f.rays.r : f.rays.p); R.D.poly(g, k ? [116 - i * 4, y + 3,118 - i * 4, y + 3,116 - i * 4, y + 12,114 - i * 4, y + 12] : [65 + i * 4, y + 3,67 + i * 4, y + 3,69 + i * 4, y + 12,67 + i * 4, y + 12], on ? (k ? S.HIS : S.WHITE) : S.DEEP); }
      R.D.rect(g, 86, y + 1,11,12, f.dark ? S.ASH : S.WHITE); R.D.rect(g, 87, y + 2,9,10, f.dark ? 1 : S.WHITE); R.D.poly(g, [91.5, y + 3,95, y + 12,88, y + 12], f.dark ? S.ASH : 1);
    };
  })();
})(globalThis.RIVAL = globalThis.RIVAL || {});
