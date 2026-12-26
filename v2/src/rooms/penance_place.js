// SHOW ME MY RIVAL 2.0 - the Penance: its name, words, options, the upper row, and its place. One broad pale stair climbs across the whole picture, out of the black and into the black. Each of you carries three stones.
//
// THE GROUND IS y = 0, as everywhere. The stair is a slope only on the screen: the lens slips the columns of the picture (cam.roll), so the right side stands higher. Bodies stay upright, feet stay on y = 0.
//   What is LONG and must look level on the screen (a beam, a thrown staff) needs R.Fort.penance.level(dx): how much lower (y down) its end must lie, dx to the right.   A cut or a body needs nothing.
// Options (S.o), kept in line with the rule (penance.rule.js) by start / before / hit below:
//   bornP, bornR    lists of the kinds already borne (true BEFORE the blow, until hit)      frees   true: this blow is of a new kind, it takes a stone off the one who is hit. false: it only hurts      kindHit  'S' 'G' 'F' of the blow that lands (null: nobody)
//   yokeP, yokeR    {S, G, F}: true while that stone hangs. A move may take it off early with off(); hit() does it for a stone nobody took
//   end             'penance' | 'hp' | null: how this blow ends the fight (set in before)      climb  0..6 stones gone in all
//   slope           default 34. Steeper 44, a landing 0. Eased; the steps stay level whatever it is
//   yokeUpP, yokeUpR   0..1 how bent they go (3 stones 1, none 0), eased towards yokeUpPT, yokeUpRT. The bodies follow it by themselves in every clip      tallP, tallR  0..1  more than upright: endlessly tall (the end)
//   barP, barR      true while the beam lies on his / your shoulders. It is never dropped by itself: bar() does it (the last scene)      yokeHide  'p' 'r' 'pr' or null: that yoke is not drawn on the body, the move draws it itself with yoke()
//   lit             world x up to which the steps are lit (999: all; the entrance goes from 0 up, step by step). gloom 0..1 more black from below      quiet 1: the place makes no sound of its own
// R.Fort.penance:
//   off(S, 'p'|'r', kind, vx, vy)       the stone breaks off its chain where it hangs, bounces down from step to step to the left, is lost, and is heard for a long time. Again for the same stone: nothing happens
//   loose(S, kind, x, y, vx, vy, o)     a stone that falls from anywhere (y up is negative). o: {size: 11 his, 8.5 yours; rest: true it comes to lie on its step; mute; fg: true it rolls to the front, large, and out of the picture (all stones of off() do)}. Returns it: {x, y, vx, vy, a, dead}
//   bar(S, 'p'|'r', vx, vy)             the beam falls off, tumbles down a step or two and lies there (world), barP / barR false
//   swing(S, 'p'|'r', v)                a push for the hanging stones, v about -8..8 (right is +)
//   at(S, 'p'|'r', kind)                {x, y} in the world: the middle of that hanging stone; without a kind the middle of the beam
//   yoke(g, x, y, angle, stones, hue, q)   draws one anywhere: x y the middle of the beam in the units of g (st.fx: x - ox, fy + y), angle in degrees on the screen (0 level, + the right end goes down), stones {S, G, F} or null, q: {who: 'p' small | 'r', a: {S, G, F} angles of the chains, half, plain: true an old one without glints}
//   stone(g, x, y, kind, angle, q)      one stone, its middle at x y, angle in degrees. q: {size, hue}         chain(g, x0, y0, x1, y1, hue, sag)  iron links from there to there
//   level(dx)  see above      groundY(x)  how far the tread really lies below y = 0 there (small, -6..6): only for things that lie on the step       puff(x, n)  dust on the steps       step(x)  world x of the middle of the step under x
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], h = R.Grit.h, G7 = R.Rig7, KS = ['S', 'G', 'F'], RAD = M.PI / 180;
  var SL = 34, SK = 2 / 180, TW = 560, TX = 100, UPH = 112, TH = 250, LEAN = 0.8, FRONT = 11, S0 = SL * SK;      // SK: rows a column for one unit of slope. TX: world x 0 lies in this column of the sheet; UPH: the row of the feet
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ------------------------------------------------------------------ the steps: broad below, narrow above
  var XS = [], AT = new Int16Array(TW + 400); (function () { var x = -60, k = 0; while (x < TW + 200) { XS.push(M.round(x)); x += 35 - 19 * M.max(0, M.min(1, x / 440)) + (h(k++, 3, 5) - 0.5) * 7; } for (k = 0, x = 0; x < AT.length; x++) { while (XS[k + 1] <= x - 100) k++; AT[x] = k; } })();
  function idx(u) { u = M.floor(u) + 100; return AT[u < 0 ? 0 : u >= AT.length ? AT.length - 1 : u]; }
  function mid(k) { return (XS[k] + XS[k + 1]) / 2; }

  // ------------------------------------------------------------------ what moves by itself. One state, new for every fight
  var A = null, ST = null, LP = null;
  function side() { return { s: { S: { a: 0, v: 0 }, G: { a: 0, v: 0 }, F: { a: 0, v: 0 } }, x: 0, y: 0, vx: 0, vy: 0, ax: 0, first: true, tip: 0, tv: 0, dir: 1 }; }
  function fresh() { if (LEN) LEN.r.S = 12; A = { t: -1, slope: SL, last: 0, ex: 0, fall: [], lie: [], puff: [], p: side(), r: side(), drawn: 0, seen: -9, dark: 0, sway: 0 }; }
  fresh();

  function unit() { var q = R.Lens7.state(); return q.sw > 60 ? q.sw / 180 : 1; }      // how many units of the bodies one pixel of the finished picture is
  function Z() { return LP ? LP.Z : 1; }
  function toU(x) { return LP ? LP.X(x) - LP.X0 : x + TX; }                       // world x -> column of the sheet as it lies now
  function groundY(x) { var u = toU(x); return (u - mid(idx(u))) * A.slope * SK / Z(); }
  function level(dx) { return dx * A.slope * SK; }

  // where the neck of a body is, in the world
  function neck(a) { var s = a.rig7, P = s && s.P, d = a.flip ? -1 : 1; if (!P || !s.n) return { x: a.x, y: a.y - (ST && a === ST.V ? 38 : 25) }; var b = s.pen ? s.pen.b : 0, y = ST && a === ST.V; return { x: a.x + d * (P[2] - b * (y ? 3.4 : 2)), y: a.y - P[3] - b * (y ? 4.6 : 2.4) }; }
  var HALF = { p: 19, r: 28 }, SIZE = { p: 8.5, r: 11.5 }, LEN = { p: { S: 7, G: 8, F: 11 }, r: { S: 12, G: 14, F: 21 } }, WHERE = { p: { S: 0.93, G: -0.93, F: -0.46 }, r: { S: 0.94, G: -0.93, F: -0.46 } };
  function tuck(n) { LEN.r.S = n || 12; }      // his front stone drawn up to the beam, so that it hides nobody's face
  function hang(w, k, q) { q = q || A[w]; var d = q.dir * WHERE[w][k] * HALF[w], t = q.tip * RAD, x = q.x + d * M.cos(t), y = q.y + M.sin(t) * d + level(d * M.cos(t)), a = q.s[k].a, L = LEN[w][k]; return { x0: x, y0: y + 1, x: x + M.sin(a) * L, y: y + 1 + M.cos(a) * L }; }

  var CALM = { p: 0.3, r: 0.75 };      // heavy things swing late and little; yours least of all
  function pend(o, w, a, dt) {
    var q = A[w], n = neck(a), k, i, vx, vy, ax, ay, s, L, H0, far;
    n.y += w === 'p' ? 0.5 : 0; far = q.first || M.abs(n.x - q.x) > 40 || M.abs(n.y - q.y) > 40; q.dir = a.flip ? -1 : 1;
    if (far) { q.x = n.x; q.y = n.y; q.vx = q.vy = 0; q.first = false; return; } if (!(dt > 0)) return;
    vx = (n.x - q.x) / dt; vy = (n.y - q.y) / dt; vx = q.vx + (vx - q.vx) * M.min(1, dt * 22); vy = q.vy + (vy - q.vy) * M.min(1, dt * 22); ax = H.cl((vx - q.vx) / dt, -1500, 1500); ay = H.cl((vy - q.vy) / dt, -1500, 1500); q.vx = vx; q.vy = vy; q.x = n.x; q.y = n.y;
    q.tv += (-q.tip * 60 - q.tv * 7 + ax * 0.12 - (a.hurt > 0 ? 200 * (a.flip ? 1 : -1) : 0)) * dt; q.tip = H.cl(q.tip + q.tv * dt, -24, 24);
    for (i = 0; i < 3; i++) { k = KS[i]; s = q.s[k]; L = LEN[w][k] + SIZE[w] * 0.5; s.v += ((-ax * CALM[w] * M.cos(s.a) - (430 + ay * 0.5 * CALM[w]) * M.sin(s.a)) / L - s.v * (w === 'p' ? 3.4 : 2.2)) * dt; if (a.hurt > 0) s.v += (a.flip ? 1 : -1) * 26 * CALM[w] * dt; s.a += s.v * dt; H0 = w === 'p' ? 0.7 : 1.3; if (s.a > H0) { s.a = H0; s.v *= -0.3; } if (s.a < -H0) { s.a = -H0; s.v *= -0.3; }
      if (s.a * s.p < 0 && M.abs(s.v) > 3.2 && a.clip !== 'idle') sfx(o, 'clank', 0.6 + i * 0.13, M.min(0.3, M.abs(s.v) * 0.03)); s.p = s.a; }
  }
  function falls(o, dt) {
    var i, q, g, v, n = A.fall.length; for (i = n - 1; i >= 0; i--) {
      q = A.fall[i]; if (q.hold) continue; q.t += dt; q.vy += 640 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.fg) { q.z = M.min(1, M.max(0, q.t - 0.16) / 0.8); q.size = q.s0 * (1 + 1.8 * q.z); q.r = q.size * 0.5; if (q.t > 0.16 && q.vx > -70) q.vx -= 380 * dt; if (q.vx < -84) q.vx = -84; } g = groundY(q.x) - q.r + (q.fg ? q.z * 46 : 0);
      if (q.y >= g && q.vy > 0) {
        v = q.vy; q.y = g; q.n++; if (q.rest && q.n > 3) { q.vx *= 0.3; q.vy = 0; q.va = 0; if (M.abs(q.vx) < 8) { q.hold = true; if (q.bar) sfx(o, 'clank', 0.4, 0.3); } continue; }
        q.vy = -M.min(150, v * 0.42 + (q.rest ? 0 : 34)); if (!q.rest) q.vx = q.vx * 0.72 - 32 - 14 * h(q.n, q.id, 3); else q.vx *= 0.6; q.va = q.bar ? q.va * -0.5 : q.vx / q.r * 57 * 0.8;
        g = q.off ? 0 : M.max(0, 1 - M.max(0, A.left - q.x) / 620); g *= g; if (!q.mute && g > 0.01) { sfx(o, 'stone', (q.bar ? 1.3 : 0.9) - 0.25 * (1 - g) + 0.1 * h(q.n, q.id, 4), (q.n === 1 ? 0.9 : 0.6) * g); if (q.n === 1) { sfx(o, 'crack', 0.55, 0.5 * g); if (v > 160 && ST) ST.kit.shake(1.6); } }
        if (g > 0.3 && !(q.z > 0.2)) A.puff.push({ x: q.x, t: 0, s: q.id * 7 + q.n, r: q.r });
      }
      if (q.x < A.left - 640) { q.dead = true; A.fall.splice(i, 1); }
    }
    for (i = A.puff.length - 1; i >= 0; i--) if ((A.puff[i].t += dt) > 0.7) A.puff.splice(i, 1);
  }
  function loose(S, kind, x, y, vx, vy, q) { q = q || {}; var r = (q.size || 11) * 0.5, s = { kind: kind, x: x, y: y, vx: vx || 0, vy: vy || 0, a: q.a || 0, va: q.va === undefined ? (vx || -40) * 4 : q.va, r: r, size: q.size || 11, n: 0, t: 0, id: (A.id = (A.id || 0) + 1), rest: q.rest, mute: q.mute, bar: q.bar, who: q.who, fg: q.fg, s0: q.size || 11, z: 0 }; A.fall.push(s); return s; }
  function off(S, w, kind, vx, vy) {
    vx = H.cl(vx === undefined ? -46 : vx, -80, 60);
    var o = S.o, y = w === 'p' ? o.yokeP : o.yokeR, p; if (!y || !y[kind]) return null; p = hang(w, kind); y[kind] = false; recount(o); sfx(o, 'clang', 0.7, 0.7); sfx(o, 'crack', 0.9, 0.6); A[w].tv += (WHERE[w][kind] * A[w].dir > 0 ? -1 : 1) * 260;
    if (S.kit) S.kit.spark(p.x0, p.y0 + 4, 7, -M.PI / 2, 3, 150, 23, 22);
    return loose(S, kind, p.x, p.y + SIZE[w] * 0.4, vx, vy === undefined ? -90 : vy, { size: w === 'p' ? 10 : 11.5, who: w, fg: true });
  }
  function bar(S, w, vx, vy) { var o = S.o, q = A[w], b = w === 'p' ? 'barP' : 'barR'; if (!o[b]) return null; o[b] = false; sfx(o, 'clank', 0.5, 0.8); return loose(S, null, q.x, q.y, vx === undefined ? -30 : vx, vy === undefined ? -60 : vy, { size: 5, rest: true, bar: true, who: w, a: q.tip, va: -70 }); }
  function recount(o) { var t = { 3: 1, 2: 0.7, 1: 0.38, 0: 0 }, y = { 3: 1, 2: 0.55, 1: 0.12, 0: 0 }, c = function (y) { return (y.S ? 1 : 0) + (y.G ? 1 : 0) + (y.F ? 1 : 0); }, a = c(o.yokeP), b = c(o.yokeR); o.yokeUpPT = y[a]; o.yokeUpRT = t[b]; o.climb = 6 - a - b; }

  function tick(o, t, mx) {
    var dt = t - A.t, f, c, e, k, S = ST; if (!S) return; f = S.st.cam; if (dt < 0 || dt > 0.3) dt = dt < 0 ? 0.016 : 0.1; if (dt > 0.05) dt = 0.05;
    // the slope: whatever the kit's own decay and kicks did since the last picture, the ground of it is ours
    c = f.roll; k = A.t < 0 ? 0 : M.max(0, 1 - 8 * (t - A.t > 0 && t - A.t < 0.3 ? t - A.t : 0)); e = A.t < 0 || M.abs(c - (A.base + A.ex) * k) > 30 ? 0 : c - A.base * k; A.t = t;
    A.slope += (o.slope - A.slope) * M.min(1, dt * 5); if (M.abs(o.slope - A.slope) < 0.05) A.slope = o.slope; A.ex = H.cl(e, -14, 14); A.base = A.slope; f.roll = A.base + A.ex;
    A.sway += ((f.sh > 1.5 ? (M.sin(t * 9) > 0 ? 1 : -1) : 0) - A.sway) * M.min(1, dt * 3); A.left = f.foc - 90; A.seen = R.Engine.frame; if (!dt) return;
    ['P', 'R'].forEach(function (w) { var a = 'yokeUp' + w, b = o[a + 'T'] - o[a]; o[a] += b * M.min(1, dt * 3.2); }); A.dark += (H.cl(o.climb / 6 * 0.75 + (o.gloom || 0), 0, 2) - A.dark) * M.min(1, dt * 2);
    pend(o, 'p', S.P, dt); pend(o, 'r', S.V, dt); falls(o, dt); if (!S.busy && !S.over) tuck();
    S.st.near = (S.st.near || 1) + ((S.busy || S.over ? 1 : 0.87) - (S.st.near || 1)) * M.min(1, dt * 4); if (S.busy || S.over) return; S.st.cam.look = 3;      // while you choose, both beams are in the picture
  }
  // the stage clears its lists before each exchange: hang on again
  function hooks(S) {
    var fx = S.st.fx, old = fx.burst; if (!old.pen) { fx.burst = function (kind, x, y, n, q) { if (kind === 'ember') { kind = 'ash'; if (q && !q.colors) q.colors = PR.bone.slice(3, 6); } return old.call(fx, kind, x, y, n, q); }; fx.burst.pen = true; }
    var b = S.st.behind; if (!b || !b.pen) { var e = function (g, ox, fy, hh) { if (LP && LP.g === g && !R.Grit.rush.k && A.under !== R.Engine.real) { A.under = R.Engine.real; shadow(g, S.P, ox, fy, 9); shadow(g, S.V, ox, fy, 11); yours(S, g, ox, fy); } if (b) b(g, ox, fy, hh); }; e.pen = true; S.st.behind = e; }
    var f = S.st.front; if (f && f.pen) return; var n = function (g, ox, fy, hh) { worn(S, g, ox, fy); if (f) f(g, ox, fy, hh); }; n.pen = true; S.st.front = n; }

  // the stage's flat shadow would be a plank across the steps: the stair is laid over it again, and each step gets its own piece of shadow
  function shadow(g, a, ox, fy, w) {
    var x, y, c, u, i, x0; if (a.hidden || a.sink || a.alpha < 0.5) return; x0 = M.max(0, M.round(a.x - ox) - 26); g.save(); g.beginPath(); g.rect(x0, fy, 52, 4); g.clip(); fill(g, LP.m[0], x0, fy, 52, 4); stair(LP, true); g.restore();
    if (a.y < -46 || LP.o.lit < 900 && a.x > LP.o.lit) return; w *= 1 + a.y * 0.012; u = unit(); for (i = -w; i <= w; i += u) { x = a.x + i; y = groundY(x) + 1.5 + (a.deep ? a.y : 0); c = 1 - i * i / w / w; if (h(M.round(x), LP.v, 53) > c * 1.7) continue; rect(g, LP.m[c > 0.45 ? 1 : 3], x - ox, fy + y, u, c > 0.3 ? 2 : 1, u); }
  }

  // ------------------------------------------------------------------ drawing: on the pixels of the finished picture, whatever the zoom
  var fill = R.Grit.kit.fill, hex = R.Pal.hex, HU = R.Grit.stain.HUES, CV = {}, cvs = 0;
  function rect(g, c, x, y, w, hh, u) { g.fillStyle = hex[c]; g.fillRect(M.round(x / u) * u, M.round(y / u) * u, M.max(1, M.round(w / u)) * u, M.max(1, M.round(hh / u)) * u); }
  var SIGN = { S: ['......#', '.....##', '....##.', '#..##..', '.###...', '..#....', '##.#...'], G: ['#######', '#..#..#', '#..#..#', '#..#..#', '#..#..#', '.#.#.#.', '..###..'], F: ['...###.', '.###...', '.##....', '##..#..', '.##....', '.###...', '...###.'] };
  // one stone as a small picture: kind, size in pixels, turned in 24 steps, three drawings
  function stoneCv(kind, n, step, v, hue, dark) {
    var key = (dark ? 'd' : '') + kind + n + ',' + step + ',' + v + ',' + hue, c = CV[key], g, x, y, a, X, Y, d, w = n / 2, i, m = HU[hue], t, N, q, cc, ss, j, e, E; if (c) return c; if (++cvs > 700) { CV = {}; cvs = 1; }
    N = M.ceil(n * 1.36) + 2; c = CV[key] = document.createElement('canvas'); c.width = c.height = N; g = c.getContext('2d'); a = step * 15 * RAD; cc = M.cos(a); ss = M.sin(a); q = kind === 'S' ? 1 : kind === 'G' ? 2 : 3; if (!SIGN[kind]) i = -1;
    function solid(x, y) { X = (x * cc + y * ss) / w; Y = (-x * ss + y * cc) / w; E = (h(M.floor(Y * 3 + 9), q, 31) - 0.5) * 0.16; e = (h(M.floor(X * 3 + 9), q, 32) - 0.5) * 0.18; d = 1 - M.max(M.abs(X) * 1.02 + E + (Y < 0 ? -Y * 0.12 : 0), M.abs(Y) * 1.02 + e, (M.abs(X) + M.abs(Y)) * 0.62 + (q === 2 && X > 0 && Y < 0 ? 0.13 : 0)); return d; }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      i = solid(x + 0.5 - N / 2, y + 0.5 - N / 2 - (x + 0.5 - N / 2) * S0); if (i <= 0) continue; j = R.Grit.flake[((y + v * 31 + q * 9) & 127) * 128 + ((x + v * 47) & 127)] / 256; t = i * w < 1.1 ? 0 : Y + X * 0.4 < -0.5 && j > 0.25 ? 4 : X * 0.7 + Y > 0.5 ? 1 : j < 0.2 ? 3 : 2;
      i = M.floor((X + 0.62) / 1.24 * 7); e = M.floor((Y + 0.56) / 1.24 * 7); if (!SIGN[kind]) t = t > 2 ? 2 : t && 1; else if (i >= 0 && i < 7 && e >= 0 && e < 7 && t >= 0 && SIGN[kind][e][i] === '#') t = 6; else if (t > 0 && i >= 0 && i < 7 && e >= 0 && e < 7) t = t > 2 ? 1 : 0;
      if (dark && t < 6) t = t > 3 && Y < -0.6 ? 2 : 0; g.fillStyle = hex[m[t]]; g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  function stone(g, x, y, kind, ang, q) { q = q || {}; var u = q.u || unit(), n = M.round((q.size || 11) / u), s, c, w; if (n > 13) n -= n % 3; s = M.round((((ang || 0) % 360) + 360) % 360 / 15) % 24; c = stoneCv(kind, n, s, M.floor(R.Engine.real * 6) % 3, q.hue === undefined ? hue() : q.hue, q.dark); w = c.width * u; g.drawImage(c, M.round((x - w / 2) / u) * u, M.round((y - w / 2) / u) * u, w, w); }
  function hue() { var s = R.Grit.stain; return s.k > 0.5 ? s.hue : 0; }
  function chain(g, x0, y0, x1, y1, hu, sag, u, m, dark) {
    u = u || unit(); m = m || HU[hu === undefined ? hue() : hu]; var dx = x1 - x0, dy = y1 - y0, L = M.sqrt(dx * dx + dy * dy), n = M.max(1, M.round(L / (3 * u))), i, k, x, y, st = M.abs(dy) >= M.abs(dx); sag = sag || 0;
    if (dark) { for (i = 0; i <= n; i++) { k = i / n; rect(g, m[0], x0 + dx * k - u * 0.5, y0 + dy * k + sag * 4 * k * (1 - k) - 1.5 * u, i & 1 ? u : 1.6 * u, 3 * u, u); } return; }
    for (i = 0; i <= n; i++) { k = i / n; x = x0 + dx * k; y = y0 + dy * k + sag * 4 * k * (1 - k); rect(g, m[0], x - 1.4 * u, y - 1.4 * u, 3 * u, 3 * u, u); }
    for (i = 0; i <= n; i++) { k = i / n; x = x0 + dx * k; y = y0 + dy * k + sag * 4 * k * (1 - k); if (i & 1) rect(g, m[5], x - (st ? 0 : u), y - (st ? u : 0), st ? u : 2 * u, st ? 2 * u : u, u); else rect(g, m[3], x - (st ? u : 0), y - (st ? 0 : u), st ? 2 * u : u, st ? u : 2 * u, u); }
  }
  function beam(g, x, y, ang, half, th, m, gap, u, plain, id, hx, hy, hr) {
    var t = ang * RAD, c = M.cos(t), s = M.sin(t), n = M.round(half * M.max(M.abs(c), M.abs(s)) / u), i, d, X, Y, w, v = M.floor(R.Engine.real * 6) % 3, st = M.abs(c) < 0.6, e;
    for (i = -n; i <= n; i++) {
      d = i / n * half; X = x + d * c; Y = y + d * s + level(d * c); if (gap && M.abs(d) < gap || hr && (X - hx) * (X - hx) + (Y - hy) * (Y - hy) < hr * hr) continue; e = h(i >> 2, id || 1, 41); w = th * (0.86 + 0.24 * e) * (M.abs(d) > half - 1.6 ? 0.6 : 1); if (st) rect(g, m[0], X - w / 2, Y, w, 2 * u, u); else rect(g, m[0], X, Y - w / 2, 2 * u, w, u);      // two wide: no gap where the raster skips one
      if (!plain && h(i >> 3, 3, 42) > 0.45 && h(i, v + 3, 45) > 0.12 && M.abs(d) < half - 1) { if (st) rect(g, m[4], X - w / 2 + u, Y, u, u, u); else rect(g, m[h(i >> 3, 5, 43) > 0.4 ? 5 : 3], X, Y - w / 2 + u, u, u, u); } if (!plain && h(i >> 2, 6, 44) > 0.72) rect(g, m[2], X, Y + w * 0.12, u, u, u);
    }
  }
  function yoke(g, x, y, ang, stones, hu, q) {
    q = q || {}; var w = q.who || 'r', u = q.u || unit(), m = HU[hu === undefined || hu === null ? hue() : hu], dark = w === 'p' && !q.light, half = q.half || HALF[w], th = q.th || (w === 'r' ? 4.6 : 3.6), t = (ang || 0) * RAD, i, k, d, X, Y, a, L, dir = q.dir || 1, X1, Y1;
    beam(g, x, y, ang || 0, half, th, m, q.gap, u, q.plain || dark, w === 'r' ? 1 : 2, q.hx, q.hy, q.hr);
    for (i = 0; i < 3; i++) {
      k = KS[i]; d = dir * WHERE[w][k] * half; X = x + d * M.cos(t); Y = y + d * M.sin(t) + level(d * M.cos(t)); rect(g, m[0], X - 1.5, Y - th / 2 - 1, 3, th + 2, u); if (!dark) rect(g, m[q.plain ? 1 : 5], X - 0.5 * u, Y - th / 2 - 0.5, u, th + 1, u);      // the iron ring round the beam
      if (!stones) continue; a = q.a && q.a[k] || 0; L = LEN[w][k]; if (!stones[k]) { L = 3; X1 = X + M.sin(a) * L; Y1 = Y + 1 + M.cos(a) * L; chain(g, X, Y + th / 2, X1, Y1, hu, 0, u, m, dark); continue; }      // a torn end
      X1 = X + M.sin(a) * L; Y1 = Y + 1 + M.cos(a) * L; chain(g, X, Y + th / 2, X1, Y1, hu, 0, u, m, dark); stone(g, X1 + M.sin(a) * SIZE[w] * 0.42, Y1 + M.cos(a) * SIZE[w] * 0.42, k, -a * 0.55 / RAD, { size: SIZE[w], u: u, dark: dark, hue: hu === undefined || hu === null ? undefined : hu });
    }
  }
  function carries(S, w) { var o = S.o, a = w === 'p' ? S.P : S.V, q = A[w]; if (!(w === 'p' ? o.barP : o.barR) || a.hidden || a.sink || (o.yokeHide || '').indexOf(w) >= 0) return null; ANG.S = q.s.S.a; ANG.G = q.s.G.a; ANG.F = q.s.F.a; return q; }
  // yours lies behind your hood, black, and only its signs are bone: so you are read first
  function yours(S, g, ox, fy) { var q = carries(S, 'p'); if (q) yoke(g, q.x - ox, fy + q.y, q.tip, S.o.yokeP, null, { who: 'p', a: ANG, dir: q.dir, u: unit() }); }
  // his, over his body
  function worn(S, g, ox, fy) {
    var a = S.V, q, u; if (!A || A.drawn === R.Engine.real) return; A.drawn = R.Engine.real; u = unit();
    if (carries(S, 'p')) grips(g, S.P, 'p', A.p, ox, fy, u);
    if ((q = carries(S, 'r'))) { yoke(g, q.x - ox, fy + q.y, q.tip, S.o.yokeR, null, { who: 'r', a: ANG, dir: q.dir, u: u, gap: 0, hx: a.x + (a.flip ? 4 - (a.eyeX || 4) : (a.eyeX || 4) - 4) - ox, hy: fy + a.y - (a.eyeY || 40) + 1, hr: 6.4 }); grips(g, a, 'r', q, ox, fy, u); }
    loosed(g, ox, fy, u);
  }
  // fingers that hang over the beam
  function grips(g, a, w, q, ox, fy, u) {
    var s = a.rig7, m = HU[hue()], i, j, d, x, y; if (!s || !s.pen || s.pen.h < 0.6) return; for (i = 0; i < (w === 'p' ? 1 : 2); i++) { d = w === 'p' ? 9 : i ? -20 : 21.5; d *= q.dir; x = q.x + d * M.cos(q.tip * RAD) - ox; y = fy + q.y + d * M.sin(q.tip * RAD) + level(d); rect(g, m[0], x - 3 * u, y - 3.4, 6 * u, 7.4, u); for (j = 0; j < 3; j++) rect(g, m[j === 2 ? 4 : 6], x + (j - 1.4) * 2 * u, y - 2.6 + (j === 1 ? -0.4 : 0.3), u, 4.6 + (j === 1 ? 1 : 0), u); }
  }
  var ANG = { S: 0, G: 0, F: 0 };
  function loosed(g, ox, fy, u) { var i, q; for (i = 0; i < A.fall.length; i++) { q = A.fall[i]; if (q.x - ox < -30 || q.x - ox > 210) continue; if (q.bar) yoke(g, q.x - ox, fy + q.y, q.a, null, null, { who: q.who, u: u }); else stone(g, q.x - ox, fy + q.y, q.kind, q.a, { size: q.size, u: u }); } }

  // dry strokes, la long and lb thick
  function brush(x, y, la, lb, seed) { var a = x / la, b = y / lb, i = M.floor(a), j = M.floor(b), u = a - i, v = b - j, n = function (i, j) { return h(i, j, seed + 80); }; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v; }
  // one pixel of the stair. U its column in the sheet, Y rows below the feet. Returns a tone, -1 where nothing is
  function tone(K, U, Y, v) {
    var yt = Y - U * S0, k, d, u, e, L, f = K.fl(U + v * 37, Y + v * 11), j = (f - 0.5) * 1.7, k0, x1, s, i, D;
    k0 = idx(U + (-Y) * LEAN); for (i = 2; i >= -2; i--) {
      k = k0 + i; if (k < 0 || k > XS.length - 2) continue; d = -S0 * mid(k) - yt; u = U + d * LEAN + j * 0.5; D = 88 + 14 * (K.big(u, 3, 26) - 0.4); e = 3.4 * M.exp(-(d - 3) * (d - 3) / 230);      // e: the edge that feet have worn away
      x1 = XS[k + 1] + e; if (u < XS[k] + 3.4 * M.exp(-(d - 3) * (d - 3) / 230) || u >= x1) continue; if (d < -FRONT) break; if (d > D + j * 3) return -1;
      s = brush(U + v * 5, yt, 34, 2.6, 1) * 0.6 + brush(U + v * 3, yt, 11, 1.7, 2) * 0.4; L = 5.3 + (s - 0.5) * 2.7 + U / TW * 0.7 - M.pow(M.max(0, d - 34) / 54, 1.25) * 5.4 + (f < 0.05 ? -2 : 0) - 1.2 * M.exp(-(d - 1) * (d - 1) / 90) * (K.big(u, d, 7) > 0.45 ? 1 : 0.2);
      if (x1 - u < 1.4) L -= 1.2; if (u - XS[k] < 1.8 + e && d < 60) L += 1.4; if (d < -FRONT + 2) L = f > 0.2 ? 6 : 3; return L > 5.1 ? 6 : L > 4 ? 5 : L > 3 ? 4 : L > 2.1 ? 3 : L > 1.3 ? 2 : L > 0.5 ? 1 : 0;
    }
    if (i >= -2 && d < -FRONT || i < -2) {      // a riser, or the side of the stair
      k = idx(U - FRONT * LEAN); d = -S0 * mid(k) - yt; if (d >= -FRONT - 1) { d = -Y; if (d > 86) return -1; return s_(K, U, Y, v) < M.max(0, d - 4) / 34 ? (d > 66 ? 2 : f > 0.75 ? 4 : 3) : f > 0.85 ? 2 : 0; }
      d = -d - FRONT; s = brush(U + v * 2, yt + v, 15, 2.4, 9); L = (M.floor(d / 16) & 1) * 12; e = 1 - d / 105; if (d < 4) return s > 0.4 ? 2 : 0; if (d % 16 < 1.2) return s > 0.42 + (1 - e) * 0.35 && f > 0.15 ? (d < 50 ? 3 : 2) : 0; if (K.md(U + L, 29) < 1.2) return f > 0.45 && e > 0.3 ? 2 : 0;
      s = brush(U + v * 3, yt, 24, 1.8, 11); return s > 0.8 + (1 - e) * 0.16 ? (d < 34 ? 2 : 1) : f < 0.03 && e > 0.4 ? 1 : 0;
    }
    return 0;
  }
  function s_(K, U, Y, v) { return K.st(U * 2 + v * 21, Y + v * 7); }      // the risers thin out into the depth
  var RAWS = [];
  var place = R.Grit.place({
    id: 'penance', bounds: [-60, 420], flakes: 10, wind: 0,
    rush: function (p) { var m = p.m; return [m[0], m[1], m[5], m[3], m[6], m[0]]; },
    build: function (K) {
      return {
        stair: K.sheets(TW, TH, function (x, y, v) { var a = RAWS[v] || (RAWS[v] = new Int8Array(TW * TH)); return (a[y * TW + x] = tone(K, x, y - UPH, v)); }),
        // the same steps before the light has come to them
        shade: K.sheets(TW, TH, function (x, y, v) { var t = RAWS[v][y * TW + x]; return t < 0 ? -1 : t === 6 ? (K.fl(x, y + v * 9) > 0.5 ? 2 : 1) : t > 3 ? (K.fl(x + v * 5, y) > 0.7 ? 1 : 0) : 0; }),
        black: K.sheets(256, 240, function (x, y, v) { var s = K.st(y * 0.5 + v * 9, x + v * 3), b = K.big(x < 128 ? x : 256 - x, y * 0.25, 17); return s > 0.965 - b * 0.13 ? 1 : 0; })
      };
    },
    back: function (p) { scale(p); behind(p); },
    floor: function (p) { stair(scale(p)); },
    front: function (p) { near(scale(p)); }
  });
  var RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; p.X0 = p.X(180) - 180 - TX; LP = p; return p; }
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; tick(o, t); if (ST) hooks(ST); b.call(a, g, t, cam, op); }; return a; }

  function behind(p) {
    var g = p.g, m = p.m, K = p.K, x, i, im = p.q.black[p.v].get(p.hue); fill(g, m[0], 0, 0, 180, 700); x = -K.md(p.cx * 0.2, 256); for (i = 0; i < 2; i++) g.drawImage(im, M.round(x) + i * 256, p.fy - 260); beyond(p);
  }
  function stair(p, only) {
    var g = p.g, o = p.o, m = p.m, X0 = p.X0, fy = p.fy, a = p.q.stair[p.v].get(p.hue), lit = o.lit === undefined ? 999 : o.lit, u, k, y;
    if (lit < 900) { slab(g, p.q.shade[p.v].get(p.hue), X0, fy); u = lit + TX; k = idx(u); u = XS[k] + X0; if (u > -60) { g.save(); g.beginPath(); y = UPH; g.moveTo(-400, fy + 200); g.lineTo(M.round(u + 200 * LEAN), fy + 200); g.lineTo(M.round(u - y * LEAN), fy - y); g.lineTo(-400, fy - y); g.closePath(); g.clip(); slab(g, a, X0, fy); g.restore(); } } else slab(g, a, X0, fy);
    if (A.dark > 0.02) rises(p); if (only) return; relics(p); chains(p); fill(g, m[0], 0, 0, 180, 2); fill(g, m[0], 0, R.Engine.H - 3, 180, 5);      // the lens goes past the edge where the picture slips: nothing but ink may lie there
  }
  // the sheet. Its steps are level at a slope of 34; at another slope each step is laid level again
  function slab(g, im, X0, fy) {
    var D = (A.slope - SL) * SK, x, k, u, y; if (M.abs(D) < 0.012) { g.drawImage(im, X0, fy - UPH); return; }
    for (x = M.max(0, -X0); x < TW && x + X0 < 180; x += 3) { u = x + 1.5; k = idx(u); y = (u - mid(k)) * D; g.drawImage(im, x, 0, 3, TH, x + X0, M.round(fy - UPH + y), 3, TH); }
  }
  // what others have left on the steps: beams without a neck under them, stones without a sign
  var OLD = [[34, 60, 0, 8], [112, 47, 1, 9], [148, 70, 1, 7], [196, 58, 0, -12], [262, 64, 1, 9], [280, 52, 1, 6], [330, 61, 0, 5], [402, 50, 1, 8], [450, 63, 0, -7]];
  function relics(p) {
    var i, q, x, y, g = p.g; for (i = 0; i < OLD.length; i++) { q = OLD[i]; x = q[0] + p.X0; if (x < -30 || x > 210 || p.o.lit !== undefined && p.o.lit < q[0] - TX) continue; y = p.fy - q[1] + (q[0] + q[1] * LEAN - mid(idx(q[0] + q[1] * LEAN))) * A.slope * SK;
      if (q[2]) { stone(g, x, y - 3, null, q[0] * 7, { size: q[3], u: 1, hue: p.hue }); stone(g, x + 7, y - 1, null, q[0] * 3, { size: q[3] * 0.6, u: 1, hue: p.hue }); } else { chain(g, x + 9, y, x + 15, y + 9 + level(6), p.hue, 0, 1, DULL(p.m)); beam(g, x, y, q[3], 15, 4, DULL(p.m), 0, 1, false, i); } }
  }
  function DULL(m) { DL[0] = m[3]; DL[2] = m[2]; DL[3] = m[1]; DL[4] = m[2]; DL[5] = m[2]; DL[6] = m[2]; return DL; } var DL = [];
  // chains with nothing on them, out of the black above
  var CH = [[-20, 74, 5], [70, 98, 4], [139, 66, 3], [207, 104, 5], [262, 80, 4], [341, 96, 5], [398, 70, 3]];
  function chains(p) {
    var g = p.g, m = p.m, i, q, x, y, y1, a, n, X, t; for (i = 0; i < CH.length; i++) {
      q = CH[i]; x = M.round(90 + (q[0] - p.cx - 90) * 0.82); if (x < -20 || x > 200) continue; y1 = p.fy - q[1]; a = 0.03 * M.sin(p.t * (0.7 + i * 0.09) + i * 2) + A.sway * 0.1; for (n = 0, y = y1; y > p.fy - 235 && y > -40; y -= 5, n++) {
        t = y1 - y; X = x - a * t; t = y > p.fy - 88 ? 2 : t > 95 ? 1 : t > 50 ? 2 : 3; if (n & 1) fill(g, m[t], X, y - 5, 1, 6); else { fill(g, m[t], X - 1, y - 4, 1, 4); fill(g, m[t], X + 1, y - 4, 1, 4); fill(g, m[t], X, y - 5, 1, 1); fill(g, m[t], X, y, 1, 1); }
      }
      t = y1 > p.fy - 88 ? 2 : 3; X = x; if (q[2] === 5) { fill(g, m[t], X - 3, y1 + 1, 1, 5); fill(g, m[t], X + 3, y1 + 1, 1, 5); fill(g, m[t], X - 2, y1, 5, 1); fill(g, m[t], X - 2, y1 + 6, 5, 1); } else if (q[2] === 4) { fill(g, m[t], X, y1, 1, 5); fill(g, m[t], X + 1, y1 + 5, 3, 1); fill(g, m[t], X + 4, y1 + 2, 1, 3); }      // an iron collar, a hook, or only the end
    }
  }
  // the stair goes on: far above, the other way, and there are more of them on it
  function beyond(p) {
    var g = p.g, m = p.m, i, x, y, X, k, n, v = p.v, X0 = 176 - p.cx * 0.12; for (i = 0; i < 34; i++) { x = X0 - i * 7; if (x < -8 || x > 182) continue; y = M.round(p.fy - 139 - i * 2.6 + level(x - 90)); fill(g, m[i > 22 ? 1 : i > 9 ? 2 : 3], x + (h(i, v, 54) > 0.7 ? 1 : 0), y, 6, 1); for (k = 1; k < 9; k++) if (h(i, k, 55 + v) > 0.35 + k * 0.07) fill(g, m[k < 4 && i < 16 ? 2 : 1], x + h(i, k, 56) * 3, y + k, 3 + h(k, i, 57) * 3, 1); }
    for (n = 0; n < 4; n++) { i = K_.md(p.t * 0.16 + n * 7.3, 30); k = i % 1; i = M.floor(i) + (k < 0.45 ? 0 : (k - 0.45) / 0.55); x = X0 + 3 - i * 7; if (i > 24 || x < 0 || x > 178) continue; y = p.fy - 139 - M.floor(i) * 2.6 + level(x - 90); X = m[i > 14 ? 2 : 4]; fill(g, X, x - 1, y - 4, 3, 4); fill(g, X, x - 3, y - 5, 2, 2); fill(g, X, x - 5, y - 6, 9, 1); fill(g, X, x - 5, y - 5, 1, 3 + (n & 1)); fill(g, X, x + 3, y - 5, 1, 3); }
  }
  var K_ = R.Grit.kit;
  // black comes up from below
  function rises(p) { var g = p.g, y, x, w = A.dark * 44, b = p.v; g.fillStyle = hex[p.m[0]]; for (y = -UPH; y < 60; y += 2) { x = w - y * LEAN * 0.6 - 44 + 11 * h((y + 200) >> 3, 2, 51) + 6 * h((y + 200) >> 1, b, 52); if (x > 0) g.fillRect(0, p.fy + y, M.round(x), 2); } }
  function near(p) {
    var g = p.g, m = p.m, i, q, u, j, r, x, y, n, b, Zz = p.Z; for (i = 0; i < A.puff.length; i++) { q = A.puff[i]; u = q.t / 0.7; for (j = 0; j < 6; j++) { r = (2 + 4 * h(j, q.s, 67)) * (u < 0.3 ? 0.5 + u * 2 : 1.25 - u) * Zz * q.r / 5; if (r < 1) continue; x = p.X(q.x) + ((h(j, q.s, 68) - 0.5) * 22 * (0.5 + u)) * Zz; y = p.fy + (groundY(q.x) - h(j, q.s, 69) * 5 - u * 6) * Zz; for (n = -M.round(r * 0.6); n < r * 0.6; n++) { b = r * M.sqrt(M.max(0, 1 - n * n / r / r * 2.2)); if (h(n, j + p.v, 78) > 0.2 + u * 0.5) fill(g, m[j % 3 ? 3 : 2], x - b * (0.7 + 0.6 * h(n, j, 79)), y + n, b * (1 + 0.8 * h(n, j, 80)), 1); } } }
  }

  var API = { off: off, loose: loose, tuck: tuck, bar: bar, swing: function (S, w, v) { var s = A[w].s; s.S.v += v; s.G.v += v * 0.9; s.F.v += v * 0.75; }, at: function (S, w, k) { if (!k) return { x: A[w].x, y: A[w].y }; var q = hang(w, k); return { x: q.x, y: q.y + SIZE[w] * 0.42 }; }, yoke: yoke, stone: stone, chain: chain, level: level, groundY: groundY, puff: function (x, n) { for (var i = 0; i < (n || 1); i++) A.puff.push({ x: x + (h(i, 7, 2) - 0.5) * 20 * i, t: -0.04 * i, s: M.random() * 999 | 0, r: 6 }); }, step: function (x) { var u = toU(x); return x + (mid(idx(u)) - u) / Z(); }, state: function () { return A; }, live: function () { return ST && R.Engine.frame - A.seen < 3 ? ST : null; }, HALF: HALF, SIZE: SIZE }; F.penance = F.penance || {}; for (var key in API) F.penance[key] = API[key];

  F.room('penance', { phrases: false, name: 'THE PENANCE', arena: arena, who: G7.BODY.penance ? 'penance' : 'r1', span: [90, 290], mid: 118, near: 74, far: 86, walk: G7.BODY.penance ? 'pe_walk' : 'walk', walkSpeed: 24, options: function () { return { bornP: [], bornR: [], frees: false, kindHit: null, yokeP: { S: true, G: true, F: true }, yokeR: { S: true, G: true, F: true }, end: null, climb: 0, slope: SL, yokeUpP: 1, yokeUpR: 1, yokeUpPT: 1, yokeUpRT: 1, tallP: 0, tallR: 0, barP: true, barR: true, yokeHide: null, lit: 999, gloom: 0, quiet: 0 }; }, music: 'room_wake', text: {
    says: '"I HAVE CARRIED IT SO LONG."',
    break: { act: 'YOU HANG YOUR STONE ON HIM, TOO.', after: ['HE CARRIES YOURS NOW.', 'HE DOES NOT ASK WHY.'] },
    letup: { act: 'YOU LIFT THE BEAM OFF HIS NECK.', after: ['YOU BOTH LISTEN UNTIL IT IS QUIET.', 'HE STANDS UP STRAIGHT.'] },
    betray: { act: 'YOU LIFT IT. HE BREATHES IN.', after: ['YOU PUT IT DOWN AGAIN.', 'NOW HE KNOWS HOW LIGHT HE WAS.'] } } });
  F.on('penance', {
    floors: function (L, HH) { return [M.min(L.y - 46, 150), M.min(HH - 70, M.round(HH * 0.6))]; },
    start: function (S, F0) {
      var o = S.o, b = F0.borne || { p: [], r: [] }; fresh(); ST = S; if (S.st && S.st.fx.clear) S.st.fx.clear(); o.bornP = b.p.slice(); o.bornR = b.r.slice(); KS.forEach(function (k) { o.yokeP[k] = b.p.indexOf(k) < 0; o.yokeR[k] = b.r.indexOf(k) < 0; }); recount(o); o.yokeUpP = o.yokeUpPT; o.yokeUpR = o.yokeUpRT; A.dark = o.climb / 6 * 0.75; S.go(118 + o.climb * 24); if (S.st) R.NightSets.place(S, S.mid, 37);
    },
    before: function (S, F0, r) { var o = S.o; o.frees = r.ev.indexOf('borne') >= 0; o.kindHit = r.won ? r[r.won] : null; o.end = F0.over ? (F0.over.by === 'penance' ? 'penance' : 'hp') : null; },
    hit: function (S, F0, r) {
      var o = S.o, l = r.won === 'p' ? 'r' : 'p'; if (!r.won) return; o.bornP = F0.borne.p.slice(); o.bornR = F0.borne.r.slice(); KS.forEach(function (k) { if (o.bornP.indexOf(k) >= 0) off(S, 'p', k); if (o.bornR.indexOf(k) >= 0) off(S, 'r', k); });
      if (r.ev.indexOf('borne') >= 0) S.go(S.mid + 24); else { S.go(S.mid - 9); sfx(o, 'stone', 0.45, 0.5); A[l].tv += 160; } F.penance.swing(S, l, (l === 'p' ? -1 : 1) * 5);
    }
  });

  // the upper row: each stone is a sign. Bone: he, or you, still carries it. When it is gone there is only a dot, and the count of what is left to bear
  R.NightRooms.add('penance', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, i, k, a; R.NightRooms.row(g, F0, y, sc, U);
    for (a = 0; a < 2; a++) { for (i = 0; i < 3; i++) { k = KS[i]; var x = a ? 94 + i * 9 : 62 + i * 9, gone = (a ? F0.borne.r : F0.borne.p).indexOf(k) >= 0; if (gone) R.D.rect(g, x + 3, y + 8, 2, 2, S.DUST); else S.sign(g, k, x, y + 4, 8, a ? S.ASH : S.WHITE); } R.D.rect(g, a ? 93 : 61, y + 1, 27, 2, S.GREY); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
