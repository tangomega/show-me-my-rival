// SHOW ME MY RIVAL 2.0 - THE WEIGH HOUSE (scales): one huge pale dial that stands on the floor, and before it, in black iron, a balance as wide as the picture: a beam that hangs from the dark, two pans on chains.
// Every blow that lands drops an iron weight into the winner's pan (Strike 3, Guard 2, Feint 1). Body: scales_body.js. Rule: scales.rule.js.
//
// WHERE THINGS ARE   X = 180 the middle of the dial and of the beam; the pans hang at X - 60 (the side you stand on) and X + 60 (his). The fight stays at X: S.go does next to nothing. Heights are over the floor.
// OPTIONS S.o       (the first two lines are the contract; start / hit / turn copy the rule into them)
//   panP, panR  0..7  the weight that lies in each pan     listP, listR  [3|2|1 ...] the pieces     tilt  -1 your pan is on the floor .. 0 level .. 1 his is        beamY  104  height of the beam's middle (let it down: the pans stop at the floor)
//   yP, yR      height of the pans' plates now (0..68, 34 level; written for every picture)          tipP, tipR  0..1 that pan is turned over     rubble  how many weights lie about     point  angle of the pointer (rad, + = to the right)     bell  seconds since it struck (99 = never)
//   side   1     1 = your pan is on the left. turn() lets the beam go round by itself when the two of you have changed sides
//   sw           the swing that dies away by itself, on top of tilt (use swing())                     swP, swR  0  a pan pushed aside, in units (+ = to the right): a door on its chain. You tween it, it does not come back by itself
//   cutP, cutR   0..1  one chain of that pan is cut: it hangs down on one side only                   offP, offR  0..1  1 = the pan is gone (it lies on the floor)
//   crack  0..1  how far the dial's face is broken: from 0.6 a piece is missing. By itself: the first pan that tips out, somebody under a third of his health
//   lit    0..1  how much of the dial is lit; at 0 it is black                                       snap  0..1  the beam is broken in the middle, both ends hang
//   fly          a weight in the air: { x, y (minus = up), w, a (turn, quarter turns) } or null: yours to draw one with (a weight thrown, bowled, caught). heap  the weights on the floor
//
// R.Scales = B, for moves and deeds (y: as for the bodies, 0 the floor, minus = up)
//   B.pan(S, 'p'|'r') -> { x, y, d }   the plate of the pan now: a.x = x, a.y = y stands in it. d: -1 it hangs left of the middle, 1 right           B.end(S, side) -> {x, y} where its chain hangs on the beam        B.on(S, u) -> {x, y} a point on top of the beam, u -1 left end .. 1 right end
//   B.ride(S, a, side, dx) -> off()    from now on body a stands in that pan and goes up and down with it (its front edge is drawn over his feet). off() lets go; he keeps his height. After the blow it is let go anyway
//   yield* B.drop(S, side, w, x, y, t) a weight goes from x, y (left out: from over the loser) into the pan in t s (0.3), the beam answers. NOBODY HAS TO CALL IT: if a move has not done so 0.1 s after its blow (H.land), the place does it itself, and tips the pan over when it is too much.
//                                      Call it BEFORE or right after H.land and it is yours; B.send(S, side, w, x, y, t) is the same without waiting for it (a plain call, no yield)
//   yield* B.tip(S, side)              the chain slips, the pan turns over, all of it crashes out and lies there; the pan is empty and rights itself (1 s)
//   yield* B.to(S, tilt, sec)          the beam goes there: -1 yours on the floor, 1 his.   B.swing(S, v)  a shove to it: v 0.5 light .. 3 heavy, + = his pan goes down first
//   B.strike(S)                        the pointer flies to the leader's side and the one dull bell sounds                 B.crash(S, x, n, d)  n weights fall on the floor round x and roll the way d
//   B.weight(g, x, y, w, k, a, m)      draws one: x, y the middle of its foot in pixels, w 3|2|1, k size (1), a quarter turns, m seven colours (left out: the plain ones). For S.fx.back / front: B.weight(g, x - ox, fy + y, 3)
//   B.X 180, B.ARM 60
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, X = 180, ARM = 60, CH = 70, SW = 34, DR = 73, DY = 60, B = R.Scales = R.Scales || {}, SZ = { 3: [17, 14], 2: [13, 11], 1: [9, 8] }, HV = { S: 3, G: 2, F: 1 }; B.X = X; B.ARM = ARM;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function up(s) { return s === 'p' ? 'P' : 'R'; }
  function tw(o, k, v, t, e) { if (t > 0) R.Engine.tween(o, k, v, t, e || 'io'); else o[k] = v; }
  function dir(o, s) { return (s === 'p' ? -1 : 1) * num(o.side, 1); }
  function lean(o) { return cl(num(o.tilt, 0) + num(o.sw, 0), -1, 1); }                       // + his pan is down
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function want(p, r) { return p === 7 ? -1 : r === 7 ? 1 : cl((r - p) / 7, -0.86, 0.86); }
  function endY(o, s) { return num(o.beamY, 104) - (s === 'r' ? 1 : -1) * lean(o) * SW * (1 - num(o.snap, 0)) - num(o.snap, 0) * 40; }
  function panY(o, s) { return M.max(0, endY(o, s) - CH + M.abs(num(o['sw' + up(s)], 0)) * 0.14); }
  function panX(o, s) { return X + dir(o, s) * ARM * (1 - 0.1 * M.abs(lean(o))) + num(o['sw' + up(s)], 0); }

  // ================================================================ the kit
  var RIDE = [], AIR = [];
  B.pan = function (S, s) { var o = S.o; return { x: panX(o, s), y: -panY(o, s), d: dir(o, s) < 0 ? -1 : 1 }; };
  B.end = function (S, s) { var o = S.o; return { x: X + dir(o, s) * ARM * (1 - 0.1 * M.abs(lean(o))), y: -endY(o, s) }; };
  B.on = function (S, u) { var o = S.o; return { x: X + u * ARM, y: -(num(o.beamY, 104) - u * dir(o, 'r') * lean(o) * SW + 5) }; };
  B.ride = function (S, a, s, dx) { var q = { S: S, a: a, s: s, dx: dx || 0 }; RIDE = RIDE.filter(function (z) { return z.a !== a; }); RIDE.push(q); S.kit.halt(a); a.airborne = false; place1(q); return function () { RIDE = RIDE.filter(function (z) { return z !== q; }); }; };
  function place1(q) { var p = B.pan(q.S, q.s), a = q.a; a.x = a.px = p.x + q.dx; a.y = p.y; a.vx = 0; }
  B.swing = function (S, v) { S.o.sv = num(S.o.sv, 0) + v; if (M.abs(v) > 0.8) H.sfx('clank', 0.6, cl(M.abs(v) * 0.3, 0.2, 0.8)); };
  B.to = function* (S, v, sec) { S.o.sw = 0; S.o.sv = 0; tw(S.o, 'tilt', v, sec || 0.4); yield sec || 0.4; };
  B.strike = function (S) { S.o.bell = 0; H.sfx('big_bell', 0.62, 1); H.sfx('toll', 0.8, 0.7); S.kit.shake(5); };
  B.crash = function (S, x, n, d) { var i; for (i = 0; i < n; i++) AIR.push({ x: x + (i - n / 2) * 5, y: -18 - i * 5, vx: (d || 0) * (30 + i * 13 % 50) + (i % 3 - 1) * 24, vy: -30 - i * 17 % 60, w: 1 + i % 3, a: 0, va: 3 + i % 4, n: 0 }); };
  // where the pieces lie in a pan: rows of at most 40, the next row on top
  function rows(l) { var out = [], x = 0, y = 0, h = 0, i, r = [], z; function shut() { r.forEach(function (q) { q.x -= x / 2; }); r = []; } for (i = 0; i < l.length; i++) { z = SZ[l[i]] || SZ[1]; if (x + z[0] > 41) { shut(); y += h; x = h = 0; } r.push({ x: x + z[0] / 2, y: y, w: l[i] }); out.push(r[r.length - 1]); x += z[0] + 0.6; h = M.max(h, z[1]); } shut(); return out; }
  B.drop = function* (S, s, w, x, y, t) {
    var o = S.o, U = up(s), l = o['list' + U], b = s === 'p' ? S.V : S.P, q, n = 0, f, z, all, dt = 0.02; w = SZ[w] ? w : 1; o.due = null; o.mine = true; o.work = (o.work || 0) + 1; t = t || 0.3; if (x === undefined) x = b.x; if (y === undefined) y = b.y - 52;
    q = rows(l.concat(w)).pop(); f = { x: x, y: y, w: w, a: 0 }; o.falls.push(f);
    try {
      while (n < t) { yield dt; n += dt; z = M.min(1, n / t); all = B.pan(S, s); f.x = x + (all.x + q.x - x) * z; f.y = y + (all.y - q.y - y) * z * z - M.sin(z * PI) * 26; f.a = z < 0.9 ? M.floor(z * 5) : 0; }
      if (o !== S.o || o.gone) return; l = o['list' + U]; l.push(w); o['pan' + U] = sum(l); z = s === 'p' ? -1 : 1; all = B.pan(S, s);
      H.sfx('clang', 0.95 - w * 0.17, 0.5 + w * 0.12); H.sfx('land', 0.75 - w * 0.12, 0.6); S.kit.shake(w * 0.9); S.kit.spark(all.x, all.y - 4, 3 + w * 2, -PI / 2, 2.4, 120, 23, 22);
    } finally { o.falls.splice(o.falls.indexOf(f), 1); o.work--; }
    all = o['pan' + U]; if (all > 7) { o.tilt = lean(o); o.sw = 0; tw(o, 'tilt', z, 0.14, 'in'); yield 0.15; H.sfx('slam', 0.6, 0.9); S.kit.shake(4); yield* B.tip(S, s); return; }
    n = num(o.tilt, 0) + num(o.sw, 0); o.tilt = want(o.panP, o.panR); o.sw = cl(n - o.tilt, -1.6, 1.6); o.sv = num(o.sv, 0) + z * w * 0.9;
    if (all === 7) { o.sw = 0; o.sv = 0; o.tilt = n; tw(o, 'tilt', z, 0.2, 'in'); yield 0.21; H.sfx('slam', 0.5, 1); H.stone(S, B.pan(S, s).x, -2, 10, 1); B.strike(S); }
  };
  B.send = function (S, s, w, x, y, t) { S.o.due = null; S.o.mine = true; R.Engine.co(function* () { yield* B.drop(S, s, w, x, y, t); }); };
  B.tip = function* (S, s) {
    var o = S.o, U = up(s), l = o['list' + U], p = B.pan(S, s), d = p.d, r = rows(l); o.due = null; o.mine = true; o.work = (o.work || 0) + 1;
    try {
      H.sfx('guard_break', 0.55, 0.9); H.sfx('yank', 0.6, 0.8); tw(o, 'tip' + U, 1, 0.22, 'in'); yield 0.12;
      r.forEach(function (q, i) { AIR.push({ x: p.x + q.x, y: p.y - q.y - 4, vx: -d * (26 + i * 21 + q.y * 3), vy: -50 - (i * 37 % 70), w: q.w, a: 0, va: 4 + i % 4, n: 0 }); }); o['list' + U] = []; o['pan' + U] = 0; S.kit.shake(5); H.sfx('clank', 0.45, 1); if (o.crack < 0.5) crack(S, 0.5); else crack(S, 1);
      n0(); yield 0.6; tw(o, 'tip' + U, 0, 0.3); H.sfx('clank', 0.9, 0.4); yield 0.3;
    } finally { o.work--; }
    function n0() { var n = lean(o); o.tilt = want(o.panP, o.panR); o.sw = cl(n - o.tilt, -1.6, 1.6); o.sv = 0; }
  };
  function crack(S, v) { var o = S.o; if (v <= num(o.crack, 0)) return; o.crack = v; H.sfx('crack', v > 0.6 ? 0.6 : 0.8, 0.9); H.stone(S, X + 20, -110, 8 + v * 10, 1); if (v > 0.6) H.stone(S, X + 44, -90, 14, 1); }
  B.crack = crack;

  var WIDE = 1.05;      // while you think, the whole balance is in the picture
  // what goes on by itself; dt in seconds
  function step(o, dt) {
    var i, q, f, n; if (!o.listP) return; dt = cl(dt, 0, 0.05); o.bell = num(o.bell, 99) + dt; o.jolt = M.max(0, num(o.jolt, 0) - dt * 3);
    if (dt > 0) { o.sv = num(o.sv, 0) + (-26 * num(o.sw, 0) - 2.1 * num(o.sv, 0)) * dt; o.sw = num(o.sw, 0) + o.sv * dt; }
    f = o.bell < 1.2 ? (o.panR === 7 ? 1 : o.panP === 7 ? -1 : 0) * num(o.side, 1) * 1.75 : cl((num(o.panR, 0) - num(o.panP, 0)) * 0.19, -1.25, 1.25) * num(o.side, 1); if (o.bell >= 1.2 && (o.panP === 7 || o.panR === 7)) f = (o.panR === 7 ? 1 : -1) * num(o.side, 1) * 1.6;
    o.pv = num(o.pv, 0) + ((f - o.point) * 60 - o.pv * 5) * dt; o.point += o.pv * dt; o.yP = panY(o, 'p'); o.yR = panY(o, 'r');
    if (o.due && (o.due.t -= dt) <= 0 && B.now && B.now.o === o) { q = o.due; o.due = null; B.send(B.now, q.side, q.w); }
    for (i = AIR.length - 1; i >= 0; i--) { q = AIR[i]; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; n = M.floor(q.a); q.a += q.va * dt; if (q.y > 0) { q.y = 0; if (q.n++ < 2 && q.vy > 60) { q.vy *= -0.32; q.vx *= 0.6; q.va *= 0.6; H.sfx(q.w > 1 ? 'clank' : 'clang', 1.1 - q.w * 0.2, 0.45); if (B.now) B.now.kit.shake(q.w * 0.8); } else { AIR.splice(i, 1); q.a = M.round(q.a) & 3; q.r = i; o.heap.push(q); if (o.heap.length > 16) o.heap.shift(); o.rubble = o.heap.length; } } }
    for (i = 0; i < RIDE.length; i++) if (RIDE[i].S.o === o) place1(RIDE[i]);
    if (B.now && B.now.o === o && !B.now.busy && !B.now.st.busy && !B.now.kneeling && !B.now.over) B.now.kit.cam.zf = WIDE;
  }

  // ================================================================ painting: all of it stands where the bodies are at any nearness of the eye. Z.k: pixels a unit
  var Z = { k: 1, x: 0 };
  function look() { var q = R.Lens7.state && R.Lens7.state(), w = q && q.gl && !q.dead && q.sw > 80 && q.sw < 180 ? q.sw : 180; Z.k = 180 / w; Z.x = w < 180 ? num(q.sx, 0) : 0; }
  function mx(p, x) { return (x - p.cx - Z.x) * Z.k; }
  function my(p, h) { return p.fy - h * Z.k; }
  var PLAIN = null;
  function rect(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  B.weight = function (g, x, y, w, k, a, m) {
    var z = SZ[w] || SZ[1], W = z[0] * (k || 1), Hh = z[1] * (k || 1), i, n, u, c, q, bh = M.max(3, M.round(Hh * 0.72)), A = ((a || 0) % 4 + 4) % 4, r = M.max(2, M.round(W * 0.17)); m = m || PLAIN || (PLAIN = G.stain.HUES[0]); x = M.round(x); y = M.round(y);
    function b(col, u0, v0, uw, vh) { if (A === 0) rect(g, col, x + u0, y - v0 - vh, uw, vh); else if (A === 2) rect(g, col, x - u0 - uw, y - Hh + v0, uw, vh); else if (A === 1) rect(g, col, x - Hh / 2 + v0, y - W / 2 - u0 - uw, vh, uw); else rect(g, col, x + Hh / 2 - v0 - vh, y - W / 2 + u0, vh, uw); }
    b(m[4], -r - 1, bh, 2 * r + 2, Hh - bh + 1); b(m[0], -r, bh - 1, 2 * r, Hh - bh + 1); b(m[5], -r + 1, bh, M.max(1, 2 * r - 2), M.max(1, Hh - bh - 1));      // the ring
    for (i = 0; i < bh; i++) { u = W / 2 * (1 - 0.3 * i / bh); b(m[4], -u, i, 1, 1); b(m[0], -u + 1, i, 2 * u - 2, 1); b(m[2], u - 1, i, 1, 1); } b(m[5], -W * 0.35, bh - 1, W * 0.7, 1);
    n = w; c = M.max(1, M.round(k || 1)); for (q = 0; q < n; q++) b(m[5], (q - (n - 1) / 2) * 3 * (k || 1) - c / 2, 2 * (k || 1), c, bh - 4 * (k || 1));      // its strokes: 1, 2 or 3
  };
  function build(K) {
    var q = {};
    // the hall of black iron: girders with rivets, shelves of weights that nobody took away, wheels with teeth. Only edges catch light
    q.wall = K.sheets(240, 280, function (x, y, v) {
      var s = K.st(x + v * 17, y + v * 29), f = K.fl(x + v * 40, y + v * 9), g = K.md(x, 60), h = K.md(y, 56), i, d, a, c;
      for (i = 0; i < 2; i++) { d = M.sqrt((x - [36, 204][i]) * (x - [36, 204][i]) + (y - [66, 96][i]) * (y - [66, 96][i])); a = M.atan2(y - [66, 96][i], x - [36, 204][i]); c = [30, 22][i] + (M.sin(a * 14) > 0.1 ? 4 : 0); if (d < c && d > c - 9 || d < 6 || d < c && M.abs(M.sin(a * 2.5)) < 0.13) return d > c - 1.4 ? (f > 0.3 ? 4 : 0) : s > 0.72 ? 3 : 1; }
      if (g < 11) return g < 1.2 ? (f > 0.35 ? 4 : 0) : g > 9.8 ? 0 : K.md(y, 14) < 2.4 && g > 4 && g < 7 ? 4 : s > 0.8 ? 3 : s < 0.2 ? 0 : 1;
      if (h < 5) return h < 1.2 ? (f > 0.25 ? 4 : 1) : h > 3.8 ? 0 : 1;
      i = M.floor((g - 13) / 12); c = K.h(M.floor(x / 60) * 4 + i, M.floor(y / 56), 41); d = 56 - h; a = M.abs(K.md(g - 13, 12) - 6); if (g > 13 && c > 0.3 && d < 9 + c * 8) { if (a < 5 - d * 0.1) return a > 3.6 - d * 0.1 ? (f > 0.4 ? 3 : 0) : d > 8 + c * 8 ? 3 : s > 0.88 ? 2 : 1; }
      return s > 0.95 ? 2 : s < 0.1 ? 1 : 0;
    });
    function face(a, b, c, d) { return K.sheets(256, 256, function (x, y, v) { var s = K.st(x + v * 19, y + v * 31), f = K.fl(x + v * 23, y), n = K.big(x, y, 34); return s > 0.9 - n * 0.14 ? a : s < 0.05 + n * 0.12 ? c : f < 0.012 ? d : b; }); }
    q.face = face(6, 5, 4, 3); q.band = face(5, 4, 3, 2); q.rim = face(2, 0, 0, 1);
    // plates of iron, bolted; what the dial throws on them is swept towards you
    q.floor = K.sheets(360, 110, function (x, y, v) {
      var s = K.st(M.round(x * 0.6) + v * 31, y * 5 + v * 13), f = K.fl(x + v * 9, y), u = x - 180, z = 1 + y / 46, e = K.md(u / z + 22, 44), r = y < 26 ? 0 : 1, l = M.abs(u) < 74 * z;
      if (y < 2) return s > 0.12 ? (l ? 6 : 4) : 1; if (y < 4) return s > 0.7 ? 3 : 0;
      if (y > 25 && y < 28 || y > 62 && y < 66) return s > 0.4 ? 0 : 1; if (y === 28 || y === 66) return f > 0.3 ? (l ? 4 : 2) : 0;
      if (e < 1.6 / z) return 0; if (e > 4 && e < 7 && (y > 7 && y < 10 || y > 32 && y < 35)) return l ? 5 : 3;
      if (l && s > 0.5 + y / 130) return y < 24 ? (s > 0.86 ? 5 : 3) : 2; return s > 0.88 ? 2 : s < 0.1 ? 1 : 0;
    });
    return q;
  }
  function band(p, sheet, cx, cy, r, amp, top) {                     // a disc laid row by row, so that it has every size without a smeared pixel
    var f = sheet[p.v].get(p.hue), y, h, w, x0, x1, n = 0; for (y = M.max(0, M.ceil((cy - r) / 2) * 2); y < p.fy; y += 2) {
      h = (y - cy) / r; if (h >= 1) break; if (top !== undefined && h < top + (p.K.h(y >> 1, p.v, 6) - 0.5) * 0.12) continue; w = M.sqrt(1 - h * h) * r; x0 = M.max(0, M.round(cx - w + (p.K.h(y >> 1, p.v, 4) - 0.5) * amp)); x1 = M.min(180, M.round(cx + w + (p.K.h(y >> 1, p.v, 5) - 0.5) * amp)); if (x1 > x0) p.g.drawImage(f, x0, y & 254, x1 - x0, 2, x0, y, x1 - x0, 2);
    }
  }
  function spoke(p, c, cx, cy, a, r0, r1, w0, w1) { var i, n = M.ceil((r1 - r0) / 1.5), s = M.sin(a), k = M.cos(a), w; for (i = 0; i <= n; i++) { w = w0 + (w1 - w0) * i / n + (p.K.h(i, p.v, 8) - 0.5) * 0.9; rect(p.g, c, cx + s * (r0 + (r1 - r0) * i / n) - w / 2, cy - k * (r0 + (r1 - r0) * i / n) - w / 2, w, w); } }      // a: 0 up, + to the right
  var SPLIT = [[0, 0], [9, 17], [4, 30], [17, 44], [12, 60], [22, 74]], SPLIT2 = [[0, 0], [-14, -5], [-24, 6], [-42, 2], [-54, 14], [-72, 12]], GAP = [[13, 25], [30, 32], [36, 24], [52, 22], [70, 8], [82, 30], [60, 66], [26, 80], [12, 62], [17, 44]];
  function dial(p) {
    var k = Z.k, o = p.o, m = p.m, g = p.g, cx = mx(p, X), cy = my(p, DY), r = DR * k, i, j, a, w, n, on, lit = num(o.lit, 1), top = lit >= 1 ? undefined : 1 - lit * 2.2, sd = num(o.side, 1) < 0 ? -1 : 1, cr = num(o.crack, 0), jl = o.bell < 0.5 ? (0.5 - o.bell) * 8 * M.sin(o.bell * 90) : 0; cx += M.round(jl);
    band(p, p.q.rim, cx, cy, r + 7 * k, 3); for (i = 0; i < 46; i++) { a = -1.95 + i / 45 * 3.9; if (p.K.h(i, p.v, 12) > 0.24) rect(g, m[4], cx + M.sin(a) * (r + 6 * k), cy - M.cos(a) * (r + 6 * k), 2, 2); }
    if (lit > 0.02) { band(p, p.q.band, cx, cy, r, 2, top); band(p, p.q.face, cx, cy, r * 0.79, 3, top); }
    for (i = -26; i <= 26; i++) { a = i * 0.075; if (i % 2 === 0 || M.abs(i) < 27) spoke(p, m[lit > 0.3 ? 0 : 2], cx, cy, a, r * 0.8, r * (i % 4 ? 0.83 : 0.87), 1, 1); }      // the fine scale
    if (cr > 0) { split(SPLIT, cr); if (cr > 0.3) split(SPLIT2, cr); if (cr > 0.6) { g.fillStyle = R.Pal.hex[m[0]]; g.beginPath(); GAP.forEach(function (q, i) { g.lineTo(M.round(cx + q[0] * k + (p.K.h(i, p.v, 14) - 0.5) * 2), M.round(cy - q[1] * k)); }); g.fill(); for (i = 0; i < 4; i++) rect(g, m[3], cx + GAP[i][0] * k, cy - GAP[i][1] * k + 1, 5 * k, 1); } }
    function split(l, c) { var i, j, n = l.length - 1, u, x, y; for (i = 0; i < n * M.min(1, c * 1.4); i++) for (j = 0; j < 9; j++) { u = j / 9; x = l[i][0] + (l[i + 1][0] - l[i][0]) * u; y = l[i][1] + (l[i + 1][1] - l[i][1]) * u; rect(g, m[0], cx + x * k, cy - y * k, (1 + i * 0.5) * k, 2 * k); } }
    // seven thick marks from the foot of each side to the top: yours climb on your side, his on his. Filled they are black blocks, open they are only an edge
    for (j = 0; j < 2; j++) for (i = 0; i < 7; i++) {
      a = (j ? 1 : -1) * sd * (1.9 - i * 0.275); n = j ? o.panR : o.panP; on = i < n; w = r * 0.9; if (cr > 0.6 && a > 0.15 && a < 1.0 && !on) continue; var tx = cx + M.sin(a) * w, ty = cy - M.cos(a) * w; if (ty > p.fy - 2) continue;
      if (on) { spoke(p, m[4], cx, cy, a, r * 0.82, r * 1.02, 9 * k, 11 * k); spoke(p, m[0], cx, cy, a, r * 0.85, r * 1.0, 6.6 * k, 8.4 * k); } else spoke(p, m[lit > 0.3 ? 0 : 3], cx, cy, a, r * 0.86, r * 0.96, 2, 2);
    }
    a = num(o.point, 0); spoke(p, m[0], cx, cy, a, -15 * k, 0, 7 * k, 3 * k); spoke(p, m[0], cx, cy, a, 0, 42 * k, 4 * k, 2.6 * k); spoke(p, m[0], cx, cy, a, 42 * k, 57 * k, 12 * k, 1.5 * k); spoke(p, m[lit > 0.3 ? 3 : 5], cx - 1, cy, a, 4 * k, 44 * k, 1, 1); rect(g, m[0], cx - 6 * k, cy - 6 * k, 12 * k, 12 * k); rect(g, m[5], cx - 2 * k, cy - 2 * k, 4 * k, 4 * k);
    if (o.bell < 0.7) for (j = 0; j < 3; j++) { w = (30 + (o.bell - j * 0.1) * 300) * k; if (o.bell < j * 0.1) continue; for (i = 0; i < 54; i++) if (p.K.h(i, j + p.v, 15) > 0.3 + o.bell * 0.7) { a = i / 54 * PI * 2; n = cy + M.sin(a) * w; if (n < p.fy) rect(g, m[M.abs(w) < r ? 0 : 6], cx + M.cos(a) * w, n, 2 + M.abs(M.sin(a)) * 6, 1 + M.abs(M.cos(a)) * 6); } }
  }
  function chain(p, x0, y0, x1, y1, w) {                             // link by link, one lying, one standing
    var k = Z.k, d = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = M.max(1, M.round(d / (4.4 * k))), i, x, y, g = p.g, h = d / n; w = (w || 3) * k;
    for (i = 0; i < n; i++) { x = x0 + (x1 - x0) * (i + 0.5) / n; y = y0 + (y1 - y0) * (i + 0.5) / n; if (i & 1) { rect(g, p.m[0], x - w / 2 - 0.5, y - h / 2 - 1, w + 1, h + 2); rect(g, p.m[4], x - w / 2 + 0.5, y - h / 2 + 1, 1, h - 1); } else { rect(g, p.m[0], x - 1.2 * k, y - h / 2 - 1, 2.4 * k, h + 2); rect(g, p.m[3], x, y - h / 2, 1, h); } }
  }
  // the plate of a pan, seen a little from above: x, y the middle of it in pixels; th how far it is turned over. half: only the edge that is nearer to you
  function plate(g, m, x, y, k, th, half, v) {
    var u, c = M.cos(th), s = M.sin(th), t, n = 23, q, X0, Y0; for (u = -n; u <= n; u += 0.8 / k) {
      q = u / n; t = 6.5 * M.sqrt(M.max(0, 1 - q * q * 0.94)) + (G.h(M.round(u + 40), v, 16) - 0.5); X0 = x + u * c * k; Y0 = y + u * s * k; if (half) { rect(g, m[0], X0, Y0 + 0.5 * k, 1.6, t * k); rect(g, m[5], X0, Y0 + (M.abs(u) < 21 ? 1.4 : 0) * k, 1.6, 1); continue; }
      if (c > 0.3) { rect(g, m[2], X0, Y0 - (1 - q * q) * 3 * k, 1.6, 3 * k); rect(g, m[4], X0, Y0 - (1 - q * q) * 3 * k, 1.6, 1); } rect(g, m[0], X0 - s * 0.5 * t * k, Y0, 1.6 + M.abs(s) * t * k, t * k * M.max(0.3, M.abs(c))); if (G.h(M.round(u * 2), v, 17) > 0.12) rect(g, m[5], X0, Y0 + (M.abs(u) < 21 && c > 0.3 ? 1 : 0) * k, 1.6, 1);
    }
  }
  function turned(o, s) { var d = dir(o, s) < 0 ? -1 : 1; return d * (num(o['tip' + up(s)], 0) * 1.75 + num(o['cut' + up(s)], 0) * 1.05); }
  function beam(p) {
    var o = p.o, k = Z.k, g = p.g, m = p.m, bx = mx(p, X), n = ARM * 1.13 * k, x, u, y, t, a = dir(o, 'r') * lean(o) * SW, by = num(o.beamY, 104), sn = num(o.snap, 0), h, w = M.abs(num(o.side, 1)) < 0.15 ? 0.15 : 1, q;
    if (sn < 0.5) { y = my(p, by + 11); for (q = -1; q < 2; q += 2) { chain(p, bx + q * 5 * k, y - 14 * k, bx + q * 5 * k, y - 190 * k, 4); } rect(g, m[0], bx - 10 * k, y - 17 * k, 20 * k, 5 * k); rect(g, m[4], bx - 10 * k, y - 17 * k, 20 * k, 1); rect(g, m[0], bx - 9 * k, y - 14 * k, 4 * k, 15 * k); rect(g, m[0], bx + 5 * k, y - 14 * k, 4 * k, 15 * k); }      // the fork it hangs in
    for (x = -n; x <= n; x++) {
      u = x / (ARM * k); q = M.abs(u); if (sn > 0 && q < 0.04 + p.K.h(M.round(x), p.v, 18) * 0.05) continue; y = by - u * a * (1 - sn) - q * 40 * sn; t = 3.2 + 6.4 * M.pow(M.max(0, 1 - q), 1.4) + (q > 1.05 ? 1.6 : q > 0.97 ? 2.6 : 0); h = (p.K.h(M.round(x), p.v, 19) - 0.5) * 0.7;
      if (p.K.md(q * 5, 1) < 0.13 && q < 0.95) t += 1.3; w = my(p, y + t * 0.75 + h); rect(g, m[0], bx + x, w, 1, t * 1.7 * k); if (p.K.h(M.round(x) >> 1, p.v, 20) > 0.1) rect(g, m[5], bx + x, w, 1, 1); if (q < 0.7 && p.K.h(M.round(x) >> 2, p.v, 21) > 0.4) rect(g, m[2], bx + x, w + t * 0.9 * k, 1, 1.4);
    }
    if (sn < 0.5) { y = my(p, by); t = 9 * k; for (x = -t; x <= t; x++) { h = M.sqrt(t * t - x * x); rect(g, m[0], bx + x, y - h, 1, 2 * h); if (M.abs(x) < t * 0.62) { h = M.sqrt(t * t * 0.4 - x * x); rect(g, m[4], bx + x, y - h, 1, 1.4); rect(g, m[4], bx + x, y + h, 1, 1); } } rect(g, m[5], bx - 1.5 * k, y - 1.5 * k, 3 * k, 3 * k); }
  }
  function hung(p, s) {
    var o = p.o, k = Z.k, g = p.g, m = p.m, U = up(s), e = B.end({ o: o }, s), ex = mx(p, e.x), ey = p.fy + e.y * k + 3 * k, x = mx(p, panX(o, s)), y = my(p, panY(o, s)), th = turned(o, s), d = dir(o, s) < 0 ? -1 : 1, c = M.cos(th), n = M.sin(th), a = my(p, panY(o, s) + 48), ax = ex + (x - ex) * 0.45, cut = num(o['cut' + U], 0), slack = ey > a ? ey - a : 0;
    a = M.max(a, ey + 6 * k); chain(p, ex, ey, ax, a, 4); if (num(o['off' + U], 0) > 0.5) { chain(p, ax, a, ax + d * 6 * k, a + 34 * k, 3); return; }
    if (cut > 0) y += cut * 16 * k; rect(g, m[0], ax - 3.5 * k, a - 3 * k, 7 * k, 6 * k); rect(g, m[4], ax - 3.5 * k, a - 3 * k, 7 * k, 1);
    [-1, 1].forEach(function (q) { var X1 = x + q * 21 * k * c, Y1 = y + q * 21 * k * n; if (cut > 0 && q === d) { chain(p, ax, a, ax + d * (3 + 8 * M.sin(p.t * 7)) * k * cut, a + 30 * k, 3); return; } chain(p, ax + q * 2 * k, a, X1, Y1, 3); });
    rows(o['list' + U]).forEach(function (q) { B.weight(g, x + (q.x * c + q.y * n) * k, y + (q.x * n - q.y * c) * k, q.w, k, 0, m); }); plate(g, m, x, y, k, th, false, p.v);
  }
  function balance(p) {
    var o = p.o, k = Z.k, g = p.g, m = p.m; hung(p, 'p'); hung(p, 'r'); beam(p);
    o.falls.concat(AIR).concat(o.fly ? [o.fly] : []).forEach(function (q) { B.weight(g, mx(p, q.x), p.fy + q.y * k, q.w, k, M.floor(q.a || 0), m); });
  }
  function under(p) {                                                // what lies on the plates: rings where the pans come down, the weights that crashed, the piece of the dial
    var o = p.o, k = Z.k, g = p.g, m = p.m, cr = num(o.crack, 0), i, x; [-1, 1].forEach(function (d) { x = mx(p, X + d * ARM * 0.92); for (i = 0; i < 26; i++) { var a = i / 26 * PI * 2; if (p.K.h(i, p.v, 23) > 0.2) rect(g, m[i % 3 ? 0 : 3], x + M.cos(a) * 25 * k, p.fy + 6 * k + M.sin(a) * 4 * k, 3 * k, 1.4 * k); } });
    if (cr > 0.6) { x = mx(p, X + 84); g.fillStyle = R.Pal.hex[m[0]]; tri(7); g.fillStyle = R.Pal.hex[m[5]]; tri(5); for (i = 0; i < 3; i++) rect(g, m[0], x + (i * 7 - 10) * k, p.fy - (6 + i * 5) * k, 6 * k, 2); } function tri(z) { g.beginPath(); [[-17, 3], [-11, -10], [-2, -12], [6, -30], [15, -20], [19, 3]].forEach(function (q) { g.lineTo(M.round(x + q[0] * k * z / 6), M.round(p.fy + 2 + q[1] * k * z / 6)); }); g.fill(); }
    o.heap.forEach(function (q, i) { B.weight(g, mx(p, q.x), p.fy + (2 + i % 4 * 2.4) * k, q.w, k, q.a, m); });
  }
  var place = G.place({
    id: 'scales', bounds: [40, 320], flakes: 16, wind: 0.1, build: build,
    back: function (p) {
      look(); var x = -p.K.md(M.round((p.cx + Z.x) * 0.45) + 60, 240), w = p.q.wall[p.v].get(p.hue); p.K.fill(p.g, p.m[0], 0, 0, 180, p.fy); for (; x < 180; x += 240) { p.g.drawImage(w, x, p.fy - 280); } dial(p); balance(p);
    },
    floor: function (p) { p.K.fill(p.g, p.m[0], 0, p.fy, 180, 220); var x = M.round(mx(p, X)) - 180, f = p.q.floor[p.v].get(p.hue); p.g.drawImage(f, x, p.fy); p.g.drawImage(f, x > 0 ? x - 360 : x + 360, p.fy); under(p); },
    front: function (p) {                                            // drawn with the bodies: a unit is a unit
      var i, q, s, o = p.o; for (i = 0; i < RIDE.length; i++) { q = RIDE[i]; if (q.S.o !== o) continue; s = B.pan(q.S, q.s); plate(p.g, p.m, s.x - p.cx, p.fy + s.y, 1, 0, true, p.v); }
    }
  }), T0 = 0;
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { var dt = t - T0; T0 = t; step(o, dt > 0 && dt < 0.2 ? dt : 0); b(g, t, cam, op); }; return a; }

  F.room('scales', { phrases: false, name: 'THE WEIGH HOUSE', arena: arena, who: R.Rig7.BODY && R.Rig7.BODY.scales ? 'scales' : 'r1', span: [178, 182], mid: X, near: 56, far: 72, walkSpeed: 26, music: 'nave',
    options: function () { RIDE = []; AIR = []; return { panP: 0, panR: 0, listP: [], listR: [], tilt: 0, sw: 0, sv: 0, beamY: 104, yP: 34, yR: 34, tipP: 0, tipR: 0, swP: 0, swR: 0, cutP: 0, cutR: 0, offP: 0, offR: 0, rubble: 0, point: 0, pv: 0, bell: 99, side: 1, crack: 0, lit: 1, snap: 0, fly: null, falls: [], heap: [], due: null, mine: false, work: 0 }; },
    text: {
      look: 'HE KNEELS UNDER THE BEAM. HE IS STILL COUNTING.', says: '"IT IS EXACT."',
      break: { act: 'YOU CUT THE BEAM DOWN ON HIM.', after: ['EVERYTHING HE EVER WEIGHED LIES ON HIM.', 'NOBODY COUNTS IT.'] },
      letup: { act: 'YOU STEP INTO THE OTHER PAN.', after: ['THE TWO PANS HANG LEVEL.', 'IT IS THE FIRST TIME.'] },
      betray: { act: 'YOU ASK FOR HIS HAND ACROSS THE BEAM. THEN YOU STEP OFF.', after: ['HE GAVE YOU HIS HAND.', 'YOUR PAN WENT UP WITHOUT YOU.'] }
    } });
  function list(n) { var l = []; while (n >= 3) { l.push(3); n -= 3; } if (n) l.push(n); return l; }
  function sync(S, f) { var o = S.o, q = f && f.pan; if (!q) return; if (sum(o.listP) !== q.p) o.listP = list(q.p); if (sum(o.listR) !== q.r) o.listR = list(q.r); o.panP = q.p; o.panR = q.r; }
  // the upper row: seven strokes for each pan, and between them the beam as it leans
  R.NightRooms.add('scales', { top: function (g, F, y, sc, U) {
    var S = R.Soot, i, l = cl((F.pan.r - F.pan.p) * 0.6, -3, 3); R.NightRooms.row(g, F, y, sc, U);
    for (i = 0; i < 7; i++) { R.D.rect(g, 62 + i * 3, y + (i < F.pan.p ? 2 : 6), 2, i < F.pan.p ? 10 : 2, i < F.pan.p ? S.WHITE : S.DUST); R.D.rect(g, 116 - i * 3, y + (i < F.pan.r ? 2 : 6), 2, i < F.pan.r ? 10 : 2, i < F.pan.r ? S.ASH : S.DUST); }
    for (i = -6; i < 7; i++) R.D.rect(g, 90 + i, y + 5 + M.round(l * i / 6), 1, 2, S.BONE); R.D.rect(g, 90, y + 3, 1, 9, S.BONE); [-6, 6].forEach(function (u) { R.D.rect(g, 89 + u, y + 9 + M.round(l * u / 6), 4, 1, S.BONE); });
  } });
  F.on('scales', {
    start: function (S, f) { B.now = S; sync(S, f); S.o.tilt = want(S.o.panP, S.o.panR); S.o.side = S.P.x <= S.V.x ? 1 : -1; S.kit.cam.zf = WIDE; },
    before: function (S, f, r) { S.o.mine = false; S.o.due = null; S.kit.cam.zf = 1.2; },
    hit: function (S, f, r) { var k = r.won === 'p' ? r.p : r.r; B.now = S; if (r.won && f && f.pan && r.ev && r.ev.indexOf('weight') >= 0 && !S.o.mine) S.o.due = { side: r.won, w: HV[k], t: 0.1 }; },
    turn: function* (S, f, r) {
      var o = S.o, n = 0, q; RIDE = []; if (o.due) { q = o.due; o.due = null; B.send(S, q.side, q.w); } while (o.work > 0 && n < 1.6) { yield 0.05; n += 0.05; }
      o.mine = false; o.fly = null; o.swP = o.swR = o.cutP = o.cutR = o.offP = o.offR = o.tipP = o.tipR = o.snap = 0; o.lit = 1; sync(S, f); q = o.tilt; o.tilt = want(o.panP, o.panR); if (M.abs(q - o.tilt) > 0.01) o.sw = cl(o.sw + q - o.tilt, -1.6, 1.6); if (o.beamY !== 104) tw(o, 'beamY', 104, 0.3);
      S.kit.cam.zf = WIDE; if (f && f.p && M.min(f.p.hp / f.p.max, f.r.hp / f.r.max) <= 0.34) crack(S, 1); n = S.P.x <= S.V.x ? 1 : -1; if (n !== o.side) { H.sfx('clank', 0.6, 0.7); tw(o, 'side', n, 0.5); yield 0.5; }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
