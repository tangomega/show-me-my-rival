// SHOW ME MY RIVAL 2.0 - the Liar in soot and bone, room VII NOTHING, and how he ends. The frame is liar_a.js, the look v2/LOOK.md.
// Everything that was drawn before has been rubbed out. What is left is a page, you, and one red line: he turns, and he is as thin as the paper. The line is the scarf, and the scarf is him.
//   In this room his body is not shown by the stage (V.alpha 0): him() below shows him, whole, turned by E.w, or as the line E.p (a list of points in the world).
//   S.o.E = { w: how much of him is turned to us -1..1, p: null | [[x, y] ..], off: a scene draws him itself, back: behind you, vib: how hard the line shakes, mask: { x, y, w, s } | null }
(function (R) {
  'use strict';
  if (!R.Liar7) return;
  var M = Math, PI = M.PI, G = R.Grit, K = G.kit, H = R.Fort.H, L = R.Liar7, ST = G.stain, P7 = R.Pal.R7, INK = P7.night[0], RED = P7.cloth, BONE = P7.bone, h = G.h, cl = H.cl, sfx = H.sfx, N = 34, OC = {};
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function q2(v) { return M.round(v * 2) / 2; }
  function box(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(q2(x), q2(y), M.max(0.5, q2(w)), M.max(0.5, q2(q))); }
  function mix(a, b, u) { return a + (b - a) * u; }

  // ---------------------------------------------------------------- a body as a sheet of paper: turned, cut, folded
  function sheet(S, a, blank, mode, col) {                                         // his picture as he stands now, 260 x 200 about his feet (130, 170), twice as dense
    var q = OC[a === S.P ? 'p' : a === S.V ? 'v' : 'x'], g, al = a.alpha; if (!q) { q = OC[a === S.P ? 'p' : a === S.V ? 'v' : 'x'] = document.createElement('canvas'); q.width = 520; q.height = 400; q.g = q.getContext('2d'); }
    g = q.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 400); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; a.alpha = 1; R.Art.live7(g, a, 130, 170, S.st.clock, mode || 0, col); a.alpha = al;
    if (blank && a.eyeX !== undefined) { var x = 130 + (a.flip ? -1 : 1) * (a.eyeX - 4), y = 169 - a.eyeY, i; for (i = -6; i < 7; i++) box(g, INK, x - M.sqrt(40 - i * i), y + i, 2 * M.sqrt(40 - i * i), 1); }
    return q;
  }
  // x, y: his feet on the screen; w: -1..1; r: turned in the plane; s: size; clip: [x0, y0, x1, y1] of the sheet; sk: leaning
  function paper(g, q, x, y, w, o) {
    var c = o && o.clip || [0, 0, 260, 200], s = o && o.s || 1; if (M.abs(w) < 0.03) return; g.save(); g.imageSmoothingEnabled = false; g.translate(q2(x), q2(y)); if (o && o.r) g.rotate(o.r); if (o && o.sk) g.transform(1, 0, o.sk, 1, 0, 0); g.scale(w * s, s * (o && o.sy || 1));
    g.drawImage(q, c[0] * 2, c[1] * 2, (c[2] - c[0]) * 2, (c[3] - c[1]) * 2, c[0] - 130, c[1] - 170, c[2] - c[0], c[3] - c[1]); g.restore();
  }
  // a line drawn with a wide dry brush, three drawings of it. p: points of the world
  function line(S, g, ox, fy, p, th, ramp, vib, part) {      // part: 1 only what goes left, -1 only what goes right (a turn before you, a turn behind you)

    var t = S.st.clock, b = M.floor(t * 6) % 3, i, j, n, m = 0, a, z, u, x, y, d, k, nx, ny, w; ramp = ramp || RED; th = th || 2.5;
    for (k = 0; k < 2; k++) for (i = 0, m = 0; i + 1 < p.length; i++) {
      a = p[i]; z = p[i + 1]; d = M.hypot(z[0] - a[0], z[1] - a[1]); if (d > 400) continue; if (part && (z[0] - a[0]) * part > 0) { m += 9; continue; } n = M.max(1, M.ceil(d / 1.5)); nx = -(z[1] - a[1]) / (d || 1); ny = (z[0] - a[0]) / (d || 1);
      for (j = 0; j < n; j++, m++) {
        u = (i + j / n) / (p.length - 1); w = th * (0.6 + 0.4 * M.sin(PI * cl(u * 1.15 + 0.1, 0, 1))) * (0.75 + 0.5 * h(m >> 2, b, 31)); y = vib ? M.sin(u * PI * 3) * M.sin(t * 95) * vib * M.sin(u * PI) : 0; x = a[0] + (z[0] - a[0]) * j / n + nx * y - ox; y = fy + a[1] + (z[1] - a[1]) * j / n + ny * y;
        if (!k) { box(g, INK, x - w / 2 - 0.5, y - w / 2 - 0.5, w + 1, w + 1); if (h(m, b, 32) < 0.05) box(g, INK, x + (h(m, b, 33) - 0.5) * 8, y + (h(m, b, 34) - 0.5) * 8, 1.5, 1); } else if (h(m, b, 35) > 0.07) box(g, ramp[h(m >> 1, b, 36) > 0.3 ? 3 : 4], x - w / 2, y - w / 2, w, w);
      }
    }
  }
  // his face by itself, any size, turned by w; at w 0 it is a line
  function face(g, x, y, w, s, back) {
    var n = M.round(14 * s), i, j, hw, v, a = M.max(0.5, M.abs(w) * 5 * s), st = s > 2 ? 1 : 0.5, side = w < 0 ? -1 : 1;
    for (i = -n / 2 - 1; i <= n / 2 + 1; i += st) { v = i / (n / 2 + 1); hw = a * M.pow(M.max(0, 1 - M.pow(M.abs(v), v > 0 ? 1.9 : 2.7)), 0.5); box(g, INK, x - hw - 1, y + i, hw * 2 + 2, st); }
    for (i = -n / 2; i <= n / 2; i += st) {
      v = i / (n / 2); hw = a * M.pow(M.max(0, 1 - M.pow(M.abs(v), v > 0 ? 1.9 : 2.7)), 0.5); if (hw < 0.3) continue; box(g, back ? BONE[2] : BONE[5], x - hw, y + i, hw * 2, st);
      if (a > 1.5) { j = hw * (0.3 + 0.3 * h(i >> 1, 1, 41)); box(g, back ? BONE[1] : BONE[3], side > 0 ? x + hw - j : x - hw, y + i, j, st); if (!back && s > 2 && h(i >> 1, 3, 41) > 0.6) box(g, BONE[4], x - hw, y + i, hw * h(i >> 1, 4, 41), st); }
    }
    if (a < 1.6) return; hw = a * 0.52; if (back) for (i = -n * 0.4; i < n * 0.4; i += st) { v = a * 0.8 * M.sqrt(1 - i * i / n / n / 0.17); box(g, i < -n * 0.12 ? INK : P7.steel[1], x - v * (0.9 + 0.1 * h(i | 0, 5, 41)), y + i, v * 2, st); }
     for (i = -1; i < 2; i += 2) for (j = 0; j < hw; j += st) { v = j / hw - 0.5; box(g, back ? BONE[5] : INK, x + i * a * 0.44 + (j - hw / 2), y - s * 1.1 + v * i * s * 1.2 - (s > 2 ? s * 0.35 * (1 - 4 * v * v) : 0), st, M.max(0.5, s * 0.8)); } if (back) return;      // two narrow cuts; from behind, the day comes through them
    box(g, BONE[2], x - 0.3 * s * side, y + s * 0.4, M.max(0.5, 0.6 * s), 1.8 * s); box(g, BONE[1], x - a * 0.22, y + 4 * s, a * 0.44, M.max(0.5, 0.5 * s));
  }

  // ---------------------------------------------------------------- what the line can be. Every shape is N points, from the foot to the head, so that each can become each
  function shape(f) { var a = [], i; for (i = 0; i < N; i++) a.push(f(i / (N - 1), i)); return a; }
  function stand(x, lean, top) { return shape(function (u) { return [x + (lean || 0) * u * u, -(top || 54) * u]; }); }
  function rod(x0, y0, x1, y1) { return shape(function (u) { return [mix(x0, x1, u), mix(y0, y1, u)]; }); }
  function zig(x0, y0, x1, y1, amp, n) { return shape(function (u) { var t = u * n, k = M.abs((t % 1) * 2 - 1) * 2 - 1, a = M.atan2(y1 - y0, x1 - x0); return [mix(x0, x1, u) - M.sin(a) * k * amp, mix(y0, y1, u) + M.cos(a) * k * amp]; }); }
  function coil(x, y, r, n, up, a0) { return shape(function (u) { var a = (a0 || 0) + u * n * 2 * PI; return [x + M.cos(a) * r, y - up * u + M.sin(a) * r * 0.28]; }); }      // round something, from its feet up
  function roll(x, y, r, n, a0) { return shape(function (u) { var a = (a0 || 0) + u * n * 2 * PI; return [x + M.cos(a) * r * (1 - u * 0.85), y + M.sin(a) * r * (1 - u * 0.85)]; }); }      // a scroll seen from its end
  function to(E, p, sec, e) { E.a = E.p || stand(E.x || 0); E.b = p; E.u = 0; E.p = E.a; tw(E, 'u', 1, sec, e); }
  function flow(E) { if (!E.b) return; var u = E.u, a = E.a, b = E.b; E.p = a.map(function (q, i) { return [mix(q[0], b[i][0], u), mix(q[1], b[i][1], u)]; }); if (u >= 1) { E.p = b; E.a = E.b = null; } }

  // ---------------------------------------------------------------- the room
  function state(S) { return S.o.E || (S.o.E = { hp: L.state(S.o).hp.r, w: 0, p: null, off: false, back: false, vib: 0, mask: null, hang: 1 }); }
  function him(S, g, ox, fy, part) {
    var E = state(S), V = S.V, t = S.o.S.t, w = E.w, x = V.x, y = V.y, q, d = V.flip ? -1 : 1, mx, my; if (E.off) return;
    if (E.p) { line(S, g, ox, fy, E.p, E.th || 3, RED, E.vib, part); if (part < 0) return; q = E.p[N - 1]; mx = q[0]; my = q[1] - 2; }
    else if (M.abs(w) < 0.13) { q = shape(function (u) { return [x + M.sin(t * 1.9 - u * 2.6) * 2.4 * u + M.sin(t * 4.7 + u * 7) * 0.7, y - 55 * u]; }); line(S, g, ox, fy, q, 3, RED, E.vib); }
    else paper(g, sheet(S, V, E.hang > 0.3), x - ox, fy + y, w);
    if (E.mask) face(g, E.mask.x - ox, fy + E.mask.y, E.mask.w, E.mask.s || 1); else if (E.p) face(g, mx - ox, fy + my, 0.9, 0.9);
    else if (E.hang > 0.3 || M.abs(w) < 0.13) face(g, x + d * (4 + 9 * E.hang) * (M.abs(w) < 0.13 ? 1 : M.max(0.4, M.abs(w))) + M.sin(t * 1.4) * 1.6 - ox, fy + y - 48 + M.sin(t * 2.1) * 2, M.cos(t * 0.8) * 0.25 + 0.8, 1);
  }
  function keep(S) {                                                    // the stage shows you; he is shown by us
    var st = S.st, E = state(S); if (S.busy || st.nil && st.nil.S === S && st.nil.f === st.front) return;
    function mine() { if (S.o.room === 7 && S.o.E === E && !S.o.deed) return true; S.V.alpha = 1; if (st.front === f) st.front = null; if (st.behind === b) st.behind = null; st.nil = null; return false; }
    function b(g, ox, fy) { if (mine() && (E.back || E.ring)) him(S, g, ox, fy, E.ring ? -1 : 0); } function f(g, ox, fy) { if (mine() && !E.back) him(S, g, ox, fy, E.ring ? 1 : 0); }
    st.nil = { S: S, f: f }; st.front = f; st.behind = b;
  }
  function pack(p, d) { var r = {}, k; for (k in p) r[k] = p[k]; r.q = d.q; return r; }
  var LEFT = [      // what has been rubbed out, in the order in which even the traces go: f(x, y) -> how far from the pencil's line. x from the left edge of the page, y up from the ground
    function (x, y) { return M.abs(M.hypot(x - 96, y - 66) - 62); },                                                                                       // a low sun
    function (x, y) { return y < 20 ? 9 : M.min(M.abs(x - 40 - M.sin(y / 30) * 3), M.abs(x - 262 + M.sin(y / 23) * 4), M.abs(y - 190 + 24 * M.sin((x - 40) / 222 * PI))); },      // a cloth between two ropes
    function (x, y) { if (x < 176 || x > 268 || y < 60 || y > 180) return 9; x = K.md(x - 176, 30); y = K.md(y - 60, 40); return x > 21 || y > 29 ? M.min(M.abs(x - 21), M.abs(y - 29)) + 1 : M.min(x, 20 - x, y, 28 - y, M.abs(x - 10)); },      // windows
    function (x, y) { return y < 58 ? 9 : M.min(M.abs(x - 128), M.abs(x - 141), M.abs(x - 170), M.abs(x - 183 + y * 0.04)); },                                      // strings
    function (x, y) { if (y > 46) return 9; var r = M.floor(y / 15), u = K.md(x + r * 9, 19) - 9.5; return M.abs(M.hypot(u, (y - r * 15) * 1.1) - 7.5); },                  // rows of heads
    function (x, y) { return M.min(M.abs(M.max(M.abs(x - 150) - 92, M.abs(y - 128) - 78)), M.abs(M.hypot(x - 178, y - 142) - 27)); }                                 // your button, and the hole in it
  ];
  L.room(7, {
    near: 60, far: 70,
    build: function (K) {
      var W = 300, T = 300;
      return {
        page: K.sheets(W, T + 60, function (x, y, v) {                // a sheet of paper that stands in the dark; torn, and gone over with something white
          var f = K.fl(x + v * 40, y + v * 9), s = K.st(x + v * 17, y + v * 29), b = K.big(x, y, 26), e = M.min(x - 10 - b * 13, W - 10 - x - K.big(y, x, 21) * 13, y - 16 - K.big(x, 4, 40) * 40, T + 34 - y - K.big(x, 9, 17) * 13) + (f - 0.5) * 4, r;
          if (e < 0) return e > -3 && s > 0.55 ? 2 : 0; if (e < 2.5) return f > 0.4 ? 3 : 1; if (e < 7 && s > 0.55) return 4;
          if (y >= T) { r = (y - T) / 34; return s > 0.86 - r * 0.45 ? (f > 0.5 ? 2 : 3) : 4; }
          r = K.big(x + 90, y * 0.7, 48); return s > 0.95 ? 3 : s > 0.94 - r * 0.2 ? 4 : f < 0.03 ? 4 : r > 0.62 && s < 0.5 ? 6 : 5;
        }),
        left: LEFT.map(function (f, i) { return K.sheet(W, 236, function (x, y) { var d = f(x + K.big(x, y, 13) * 3, 236 - y - K.big(y, x, 11) * 3), s = K.st(x + i * 31, y), r = K.big(x + i * 70, y, 24); return x < 24 || x > 274 ? -1 : d < 1.3 ? (r > 0.66 ? -1 : s > 0.66 ? 2 : s > 0.24 ? 3 : -1) : d < 5 && r > 0.4 && s > 0.62 ? 4 : d < 9 && r > 0.55 && s < 0.22 ? 6 : -1; }); }),
        ground: K.sheets(W, 22, function (x, y, v) { var s = K.st(M.round(x * 0.5) + v * 31, y * 5 + v * 13), f = K.fl(x + v * 21, y), a = 5 - 3 * M.abs(x / 150 - 1), e = y < 11 ? (11 - y) / a : (y - 11) / (a * 2.2); return x < 16 + s * 22 || x > 282 - s * 26 ? -1 : e + (f - 0.5) * 0.7 > 1 ? -1 : s > 0.9 ? 4 : s > 0.8 ? 2 : 0; })
      };
    },
    back: function (p) {
      var S = p.o.S, E = p.o.E, i, k = S && E ? (E.hp - S.hp.r) / (E.hp || 1) : 0, x = -60 - p.cx, j = p.v; p.g.drawImage(p.q.page[p.v].get(p.hue), x, p.fy - 300);
      for (i = 0; i < 6; i++) if (k < (i + 1) / 7 && !(p.o.bare > i))      // one trace after the other goes, as his health does
        p.g.drawImage(p.q.left[i].get(p.hue), x + (j === i % 3 ? 1 : 0), p.fy - 236 + (j === 2 ? 1 : 0));
    },
    floor: function (p) { var c = p.o.cut || 0, x = -60 - p.cx; if (!p.o.noline) p.g.drawImage(p.q.ground[p.v].get(p.hue), x, p.fy - 10 + c); },
    tick: function (S, dt) {
      var E = state(S), s = S.o.S, V = S.V, a, w; if (S.o.deed) return; keep(S); V.alpha = 0; if (E.fn) E.p = E.fn(); else flow(E); E.vib = M.max(0, E.vib - dt * E.vib * 3.2 - dt); if (S.busy) return;
      E.off = E.back = false; E.mask = null; if (E.p) E.p = null;
      if (s.pick) { w = 1; a = 9; } else { a = M.sin(s.t * 0.62 + 0.4); w = a * a * a * (0.35 + 0.65 * s.hp.r); a = 5; } if (s.hit && s.t - s.hit.t < 0.3) E.vib = M.max(E.vib, 3);
      E.w += (w - E.w) * M.min(1, dt * a); E.hang += ((s.pick ? 0 : 1) - E.hang) * M.min(1, dt * a);
    }
  });

  // ---------------------------------------------------------------- the blows. In all of them d is the way from the winner to the loser
  function add(cell, id, who, fl, fn) {
    L.add([7], cell, id, who, fl, function* (c, A, Z, d, S) { var E = state(S); clean(E); S.V.alpha = 0; tw(E, 'hang', 0, 0.1); try { yield* fn(c, S, E, S.kit, A, Z, d); } finally { clean(E); S.P.alpha = 1; } });
  }
  function clean(E) { E.off = E.back = E.ring = false; E.p = E.a = E.b = E.fn = E.mask = null; E.th = 3; E.u = 0; }
  function whole(E, sec) { clean(E); E.w = 0.05; tw(E, 'w', 1, sec || 0.2, 'out'); }
  function thin(E, sec) { tw(E, 'w', 0, sec || 0.12, 'in'); }
  function draw(S, f, back) { S.fx[back ? 'back' : 'front'].push(f); }
  function wipe(S, own) { var q = S.fx; q.own = q.own || own; q.back.length = q.front.length = 0; if (q.own) q.front.push(function (g, ox, fy) { him(S, g, ox, fy); }); }      // own: a scene outside of a blow, where the room's own hand is still

  // He lies down and is the ground, the whole page long. You stand on a string, and he plucks it.
  add('S', 'pluck', 'r', '', function* (c, S, E, k, V, P, d) {
    var x0 = V.x - d * 60, x1 = P.x + d * 110, m; H.near(S, 1); thin(E); k.play(P, 'dash', 0.2); k.go(P, P.x - d * 16, 0.2, k.eOut); sfx('whoosh_f', 1.2, 0.5); yield 0.16; k.play(P, 'thrust', 0.2, 0, 1);
    E.p = stand(V.x); E.mask = { x: V.x, y: -50, w: 0.9, s: 1 }; to(E, rod(x0, -1.5, x1, -1.5), 0.24, 'in'); tw(E.mask, 'x', P.x + d * 44, 0.24, 'in'); tw(E.mask, 'y', -7, 0.24, 'in'); yield 0.24;      // your thrust meets nobody
    sfx('string', 0.5, 0.8); k.shake(3); E.vib = 4; k.puff(P.x + d * 60, 60, false); yield 0.2; k.play(P, 'land', 0.3, 0, 1); yield 0.22; sfx('string', 0.7, 0.4); m = P.x;
    function bow(y, w) { return shape(function (u) { var x = mix(x0, x1, u), a = (x - m) / w; return [x, -1.5 + y * M.exp(-a * a)]; }); }
    to(E, bow(17, 34), 0.3, 'out'); P.sink = true; k.lift(P, 14, 0.3, k.eOut); sfx('yank', 0.6, 0.8); yield 0.36; P.sink = false;
    to(E, bow(-58, 30), 0.05, 'in'); sfx('string', 1.4); sfx('cut_big', 1.1, 0.7); k.lift(P, -30, 0.05); yield 0.05; H.land(c, S, d); E.vib = 15; k.play(P, 'flung'); P.airborne = true; P.trail = 0.4; k.go(P, m + d * 20, 0.95, k.eLin); k.lift(P, -128, 0.4, k.eOut); k.puff(m - 9, -80, true); k.puff(m + 9, 80, true); tw(E.mask, 'y', -30, 0.12); yield 0.09;
    to(E, bow(0, 30), 0.1); E.vib = 13; tw(E.mask, 'y', -7, 0.25, 'in'); yield 0.32; to(E, stand(V.x), 0.3, 'in'); tw(E.mask, 'x', V.x, 0.3); tw(E.mask, 'y', -50, 0.3); k.lift(P, 0, 0.36, k.eIn); yield 0.24; k.play(P, 'slam', 0.4, 0, 3); yield 0.12; P.airborne = false; P.y = 0; k.shake(4); sfx('land', 0.6); k.puff(P.x, 70, true); whole(E, 0.25); k.play(V, 'bow'); yield 0.75; k.play(P, 'getup7', 0.8, 2, 6); yield 0.6;
  });

  // Your cut goes through him, and now there are two of him. Two lines and a face for a screw: he is a pair of scissors, and you stand between the blades.
  add('G', 'shears', 'r', '', function* (c, S, E, k, V, P, d) {
    var a = { o: 0, y: 26, x: V.x, r: 0 }, x; H.near(S, 1.2, (P.x + V.x) / 2); thin(E, 0.1); k.play(P, 'dash', 0.14); P.trail = 0.2; k.go(P, V.x - d * -34, 0.14, k.eIn); yield 0.07; k.cut(P, 'strike', 0.08); yield 0.08; x = V.x; sfx('clash_s', 1.5, 0.6); sfx('screen_cut', 1.2, 0.5); k.line(x + d * 12, -20, x - d * 16, -36, 3, 0.16, 23, 23); k.hold(0.06); E.off = true;
    draw(S, function (g, ox, fy) {
      var i, s, r, q, n; for (i = -1; i < 2; i += 2) {
        if (a.r < 1) { r = a.r; q = -27 + i * mix(14, 0, r); s = mix(PI / 2, 0, r); n = 13 + 26 * r; line(S, g, ox, fy, [[a.x + i * 4 * (1 - r) - M.cos(s) * n, q - M.sin(s) * n], [a.x + i * 4 * (1 - r) + M.cos(s) * n, q + M.sin(s) * n]], 3); continue; }
        s = i * a.o; q = [a.x + d * 70 * M.cos(s), -a.y + 70 * M.sin(s)]; r = [a.x - d * 24 * M.cos(s), -a.y - 24 * M.sin(s)]; line(S, g, ox, fy, [r, [a.x, -a.y], q], 4); line(S, g, ox, fy, roll(r[0] - d * 8, r[1] - 5 * i, 8, 1).map(function (p) { p[0] = r[0] - d * 8 + (p[0] - r[0] + d * 8); return p; }).slice(0, 1).concat(ringOf(r[0] - d * 7, r[1] - 3 * i, 8)), 3);
      }
      face(g, a.x - ox, fy - a.y, 0.9, a.r < 1 ? 0.9 : 1.1);
    });
    k.play(P, 'lowguard', 0.2); yield 0.24; tw(a, 'r', 1, 0.22, 'in'); k.play(P, 'idle', 0.2); yield 0.23; sfx('draw', 1.2, 0.8); tw(a, 'o', 0.62, 0.24, 'out'); tw(a, 'x', P.x - d * 26, 0.3, 'out'); k.play(P, 'guard', 0.14, 0, 1); yield 0.36;      // it opens, and it is wide
    tw(a, 'o', 0.05, 0.07, 'in'); tw(a, 'x', P.x - d * 20, 0.07, 'in'); yield 0.065; sfx('clash_s', 0.7); H.land(c, S, d); k.line(P.x - d * 30, -30, P.x + d * 60, -24, 5, 0.22, 23, 23); k.play(P, 'swept', 0.2); sfx('draw', 1.8, 0.7); k.go(P, P.x + d * 44, 0.5, k.eOut); k.hop(P, P.x + d * 44, 20, 0.46); k.play(P, 'whirl', 0.46); P.land = 'crouchland'; H.near(S, 1); yield 0.16;
    tw(a, 'o', 0.4, 0.12); yield 0.14; tw(a, 'o', 0.05, 0.08); sfx('clash_s', 1.3, 0.6); yield 0.14; tw(a, 'o', 0.4, 0.12); yield 0.14; tw(a, 'o', 0.05, 0.08); sfx('clash_s', 1.5, 0.4); yield 0.2;      // twice more, at nothing, pleased with himself
    V.x = V.px = a.x; E.off = false; wipe(S); E.p = rod(a.x - d * 24, -a.y, a.x + d * 60, -a.y); to(E, stand(a.x), 0.22, 'in'); yield 0.24; whole(E); k.play(V, 'idle'); yield 0.3;
  });
  function ringOf(x, y, r) { var a = [], i; for (i = 0; i < 9; i++) a.push([x + M.cos(i * PI / 4) * r, y + M.sin(i * PI / 4) * r * 0.8]); return a; }

  // You hold your Guard before you. He does not look at it: he takes you by the edge, turns you, and you are as thin as he is.
  add('F', 'turned', 'r', '', function* (c, S, E, k, V, P, d) {
    var u = { w: 1, r: 0, x: P.x, y: 0, th: 0 }; k.play(P, 'guard', 0.2, 0, 1); tw(E, 'w', 1, 0.1); k.play(V, 'walk'); k.go(V, P.x - d * 38, 0.5, k.eIO); H.near(S, 1.45, P.x - d * 18); sfx('step', 0.8, 0.5); yield 0.26; sfx('step', 0.86, 0.5); yield 0.26;
    k.play(V, 'catch', 0.2, 0, 1); yield 0.2; P.alpha = 0; sfx('tick', 0.7);
    draw(S, function (g, ox, fy) { if (M.abs(u.w) > 0.11) paper(g, sheet(S, P), u.x - ox, fy + u.y, u.w, { r: u.r }); else line(S, g, ox, fy, [[u.x + M.sin(u.r) * 0, u.y], [u.x + M.sin(u.r) * 40, u.y - M.cos(u.r) * 40]], 2.4, P7.wood); });
    tw(u, 'w', 0.3, 0.18); yield 0.22; tw(u, 'w', 0.7, 0.12); yield 0.14; tw(u, 'w', 0, 0.16, 'in'); sfx('curtain', 1.6, 0.5); yield 0.2; k.play(V, 'fold'); yield 0.36;      // you, seen from the side. He lets go of you with two fingers
    k.cut(V, 'kick', 0.1); H.near(S, 1.05); yield 0.1; H.land(c, S, d); P.alpha = 0; sfx('whoosh_s', 1.5); tw(u, 'x', cl(P.x + d * 36, 34, 146), 1.05, 'out'); tw(u, 'y', -64, 0.3, 'out'); S.fx.hook = function (dt) { if (S.fx.fl) { u.th += dt * 8; u.w = M.cos(u.th); u.r = d * 0.5 * M.sin(u.th * 0.6); } }; S.fx.fl = 1; yield 0.32;
    tw(u, 'y', -34, 0.3); yield 0.3; tw(u, 'y', -2, 0.32); sfx('whoosh_f', 0.8, 0.3); k.play(V, 'idle', 0.3); yield 0.33; S.fx.fl = 0; u.w = 0; tw(u, 'r', d * PI / 2, 0.14, 'in'); yield 0.18; sfx('tick', 0.5); yield 0.22;      // down like a leaf, and flat
    P.x = P.px = u.x; u.r = 0; u.w = 0.1; k.play(P, 'skid'); tw(u, 'w', 1, 0.16, 'back'); sfx('leap', 1.3, 0.5); yield 0.17; P.alpha = 1; wipe(S); k.play(P, 'stagger', 0.5); yield 0.4;
  });

  // He winds himself round you to make you dizzy, nearer and nearer, his face goes round with him. One cut goes through every turn of him.
  add('S', 'unwound', 'p', '', function* (c, S, E, k, P, V, d) {
    var a = { r: 40, a: d > 0 ? 0 : PI, up: 40, n: 0.6 }, x = P.x, bits = [], t = 0, i; H.near(S, 1.35, x + d * 8); thin(E, 0.1); yield 0.1; E.p = stand(V.x); E.a = null; to(E, coil(x, -3, 40, a.n, 40, a.a), 0.16, 'in'); sfx('whoosh_f', 0.8, 0.6); k.play(P, 'guard', 0.14, 0, 1); yield 0.17;
    E.fn = function () { var q = coil(x, -3, a.r, a.n, a.up, a.a); E.mask = { x: q[N - 1][0], y: q[N - 1][1] - 3, w: M.cos(a.a + a.n * 6.28) * 0.9, s: 0.9 }; return q; }; E.ring = true; tw(a, 'a', a.a + d * 15, 0.85, 'lin'); tw(a, 'n', 4, 0.6); tw(a, 'r', 17, 0.85, 'in');
    for (i = 0; i < 4; i++) { P.flip = !P.flip; sfx('whoosh_f', 0.9 + i * 0.15, 0.4); yield 0.17; } P.flip = d < 0; k.play(P, 'spincut', 0.2, 0, 2); yield 0.17;
    E.fn = null; E.ring = false; E.off = true; bits = shape(function (u, i) { return i; }).slice(0, N - 3).filter(function (i) { return i % 3 === 0; }).map(function (i) { var q = E.p.slice(i, i + 4), s = q[1][0] < x ? -1 : 1; return { q: q, vx: s * (50 + 90 * h(i, 1, 61)), vy: -60 - 120 * h(i, 2, 61), x: 0, y: 0, f: 0 }; });
    V.x = V.px = x + d * 24; k.cut(P, 'spin', 0.01); k.arc(P, 0, 34, 1); sfx('screen_cut', 1.1); H.land(c, S, d); k.line(x - 52, -20, x + 52, -26, 4, 0.2, 23, 23); H.near(S, 1);
    draw(S, function (g, ox, fy) { bits.forEach(function (b) { line(S, g, ox, fy, b.q.map(function (p) { return [p[0] + b.x, M.min(-1, mix(p[1] + b.y, -1.5, b.f))]; }), 2.6); }); if (E.mask) face(g, E.mask.x - ox, fy + E.mask.y, E.mask.w, 1); });
    E.mask = { x: x + d * 20, y: -40, w: 0.9, s: 1 }; tw(E.mask, 'x', x + d * 66, 0.6, 'out'); tw(E.mask, 'y', -5, 0.6, 'in');
    S.fx.hook = function (dt) { bits.forEach(function (b) { if (t < 9) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.q[1][1] + b.y > -2) { b.vy = 0; b.vx *= 0.8; b.f = M.min(1, b.f + dt * 8); b.y = -2 - b.q[1][1]; } } }); }; yield 0.7; k.play(P, 'idle', 0.3); yield 0.2;
    V.x = V.px = x + d * 66; t = 9; bits.forEach(function (b, i) { b.f = 1; tw(b, 'x', V.x - b.q[1][0], 0.2 + i * 0.03, 'in'); }); for (i = 0; i < 4; i++) { sfx('string', 0.8 + i * 0.12, 0.35); yield 0.13; }      // the pieces come back to the face like hair to a comb
    E.off = false; wipe(S); E.p = zig(V.x - 9, -1, V.x + 9, -3, 2, 5); to(E, zig(V.x, 0, V.x, -54, 4, 6), 0.22, 'out'); tw(E.mask, 'y', -52, 0.2, 'out'); yield 0.24; to(E, stand(V.x), 0.2); E.vib = 5; yield 0.3;
  });

  // He makes himself a lance. It meets your Guard and folds up against it like a rule, all of him, down to the length of a hand: then you let him go.
  add('G', 'rule', 'p', '', function* (c, S, E, k, P, V, d) {
    var x = P.x + d * 17, y = -21, X; H.near(S, 1.25, (P.x + V.x) / 2 - d * 4); thin(E, 0.1); yield 0.08; E.p = stand(V.x); to(E, rod(V.x + d * 24, y - 3, V.x - d * 12, y), 0.18); k.play(P, 'guard', 0.2, 0, 1); sfx('draw', 1.4, 0.6); yield 0.2; to(E, rod(V.x + d * 34, y - 4, V.x + d * 4, y), 0.2, 'out'); yield 0.24;
    to(E, rod(x + d * 56, y, x, y), 0.07, 'in'); sfx('whoosh_s', 1.4); yield 0.065; k.play(P, 'parry', 0.2, 0, 1); H.clang(S, x, y, 0.8, H.rad(d, 0.5)); to(E, zig(x + d * 34, y, x, y, 13, 5), 0.11, 'out'); k.go(P, P.x - d * 7, 0.2); k.shake(3); for (X = 0; X < 4; X++) { sfx('tick', 1.6 - X * 0.2, 0.8); yield 0.028; } H.near(S, 1.6, x); to(E, zig(x + d * 17, y, x, y, 17, 5), 0.3); E.mask = { x: x - d * 1, y: y, w: 0.35, s: 1 }; sfx('string', 1.7, 0.5); yield 0.42;
    k.play(P, 'pushaside', 0.18, 0, 2); yield 0.07; H.near(S, 1); V.x = V.px = x + d * 10; H.land(c, S, d); X = x + d * 74; E.mask = null; to(E, rod(X + d * 10, -34, X - d * 40, -26), 0.12, 'out'); sfx('string', 0.6); k.spark(x, y, 12, H.rad(d, 0), 1, 260, 23, 22); yield 0.12; to(E, rod(X, 0, X - d * 16, -55), 0.09, 'in'); yield 0.09;      // he goes into the ground at the far side of the page, and trembles
    V.x = V.px = X; E.vib = 12; sfx('string', 0.9); sfx('stone', 1.2, 0.5); k.shake(3); k.puff(X, d * 40, true); yield 0.3; k.play(P, 'idle', 0.3); E.vib = 8; yield 0.3; to(E, stand(X), 0.3); yield 0.34;
  });

  // He is all Guard, flat and wide. You go round him: from the side there is nothing there. So you take the edge, and roll him up like a carpet.
  add('F', 'carpet', 'p', '', function* (c, S, E, k, P, V, d) {
    var u = { k: 0, r: 0 }, x = V.x, q; H.near(S, 1.3, x - d * 6); tw(E, 'w', 1.1, 0.1); k.play(V, 'guard', 0.16, 0, 1); yield 0.16; S.st.top = 'r'; k.play(P, 'sprint'); k.go(P, x + d * 40, 0.44, k.eLin); sfx('dash', 1.2, 0.6); yield 0.44; S.st.top = 'p'; P.flip = d > 0; k.play(P, 'pushaside', 0.14, 0, 1); sfx('tick', 0.8); yield 0.12; E.off = true;
    draw(S, function (g, ox, fy) {
      if (u.r) return; var e = mix(38, -30, u.k), l = 130 + (d > 0 ? -45 : -e), i, R0 = 3 + u.k * 5, X = x + d * e; paper(g, sheet(S, V), x - ox, fy, 1, { clip: d > 0 ? [l, 0, 130 + e, 200] : [l, 0, 175, 200] });
      box(g, INK, X - R0 - 0.5 - ox, fy - 61, R0 * 2 + 1, 61); for (i = 0; i < 9; i++) { box(g, RED[i & 1 ? 2 : 3], X - R0 + K.md(i * 7 + u.k * 60, R0 * 2 - 1) - ox, fy - 58 + i * 6.4, 1.5 + h(i, 1, 71) * 2, 6); } box(g, BONE[4], X + (d > 0 ? -R0 : R0 - 1) - ox, fy - 58, 1, 54); line(S, g, ox, fy, roll(X, -61, R0, 2, u.k * 9).map(function (p) { return [p[0], -61 + (p[1] + 61) * 0.4]; }), 1.4);
    });
    k.play(P, 'sprint'); k.go(P, x - d * 34, 0.42, k.eIn); tw(u, 'k', 1, 0.42, 'in'); P.flip = d > 0; sfx('curtain', 1.2, 0.8); yield 0.3; P.flip = d < 0; yield 0.13; k.play(P, 'bigboot', 0.2, 0, 1); sfx('step', 0.6); yield 0.17; k.cut(P, 'kick', 0.07); yield 0.07;
    V.x = V.px = x - d * 6; H.land(c, S, d); H.near(S, 1); u.r = 1; E.w = 0; wipe(S); E.off = false; E.th = 2.6; u.x = x - d * 20; u.a = 0; E.fn = function () { return roll(u.x, -11, 11, 3.4, u.a); }; tw(u, 'x', x + d * 34, 0.6, 'out'); tw(u, 'a', d * 13, 0.6, 'out'); E.mask = { x: x, y: -58, w: 0.8, s: 1 }; tw(E.mask, 'x', x + d * 30, 0.6, 'out'); tw(E.mask, 'y', -6, 0.6, 'in'); sfx('shove', 0.8); sfx('whoosh_s', 0.7); yield 0.62;
    q = u.x; E.fn = null; to(E, rod(q - d * 14, -1.5, q + d * 46, -1.5), 0.22, 'out'); sfx('curtain', 1.6, 0.7); k.play(P, 'idle', 0.3); yield 0.4; V.x = V.px = q + d * 6; to(E, stand(V.x), 0.26, 'in'); tw(E.mask, 'x', V.x, 0.26); tw(E.mask, 'y', -52, 0.26); yield 0.28; E.vib = 4; yield 0.2;      // rolled out again, and up
  });

  // ---------------------------------------------------------------- how you get here, and the blow in the cloth
  function show(S, n, g, t, cx, fy, now) {                              // the picture of a room, without colour; now: as it is, else as it was half-way through its fight
    var d = L.rooms[n], s = S.o.S, o = {}, i; if (!d || !d.back) throw 0; d.q = d.q || (d.build ? d.build(K) || {} : {}); for (i in S.o) o[i] = S.o[i]; o.rip = null; o.room = n;
    if (!now) { o.E = null; o.bare = 0; o.S = {}; for (i in s) o.S[i] = s[i]; o.S.hp = { p: 1, r: n === 7 ? 1 : 0.6 }; o.S.pick = o.S.hit = null; o.S.room = n; }
    i = { g: g, t: t, cx: cx, cy: 0, fy: fy, o: o, hue: 0, m: ST.HUES[0], v: M.floor(t * 6) % 3, q: d.q, K: K, wind: 0 }; g.save(); box(g, INK, 0, 0, 180, 700); d.back(i); if (d.floor) d.floor(i); if (d.front) d.front(i); g.restore();
  }
  function other(S, n, v) {                                             // the same as a card: 180 x 260, the ground at 200
    var q = document.createElement('canvas'), g, i; q.width = 180; q.height = 260; g = q.getContext('2d'); g.imageSmoothingEnabled = false;
    try { show(S, n, g, 3 + v / 6, 0, 200); } catch (e) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(g, INK, 0, 0, 180, 260); for (i = 0; i < 150; i++) box(g, ST.HUES[0][n === 7 ? 5 : 1 + (i + n) % 5], 12 + h(i, n, 81) * 110, 10 + h(i, n, 82) * 180, 20 + 50 * h(i, n, 83), 2 + h(i, n, 84) * 7); }
    return q;
  }
  // The sixth picture is a board, and it turns: once, faster, and when it stands edge-on to us it is a red line. That is him; the rest of the world is not there.
  L.room(7, {
    enter: function* (S) {
      var k = S.kit, P = S.P, V = S.V, E, a = { r: 0, y: 0, k: 1 }, im = [], i; for (i = 0; i < 3; i++) im.push(other(S, 6, i)); L.go(S, 7); E = state(S); clean(E); E.off = true; E.w = 0; V.alpha = 0; wipe(S, 1); S.o.bare = 0; S.o.noline = true; P.flip = false; k.play(P, 'idle'); V.x = V.px = 90 + 30; k.go(P, 60, 0.3); H.near(S, 1, 90);
      draw(S, function (g, ox, fy) {
        var w = M.cos(a.r), v = M.floor(S.st.clock * 6) % 3, x = mix(90, V.x, 1 - a.k) - ox, W = 100 * w; if (a.k <= 0) return; if (M.abs(w) < 0.045) { line(S, g, ox, fy, rod(x + ox, 60 * a.k, x + ox, -56 - 200 * a.k), 2 + 2 * a.k); return; }
        box(g, INK, x - M.abs(W) - 2, 0, M.abs(W) * 2 + 4, fy + 70); g.save(); g.translate(x, fy - 200 * 1.1); g.scale(w * 1.1, 1.1); if (w < 0) { for (i = 0; i < 60; i++) box(g, ST.HUES[0][h(i, 1, 91) > 0.5 ? 1 : 2], -86 + 172 * h(i, 2, 91) * 0.7, 260 * h(i, 3, 91), 20 + 30 * h(i, 4, 91), 2); box(g, ST.HUES[0][3], -90, 90, 180, 7); box(g, ST.HUES[0][3], -4, 0, 8, 260); } else g.drawImage(im[v], -90, 0); g.restore();
        box(g, BONE[4], x + (M.sin(a.r) > 0 ? 1 : -1) * M.abs(W), 0, 1.5, fy + 68);
      }, true);
      sfx('door_burst', 0.6, 0.5); tw(a, 'r', 0.35, 0.4, 'out'); yield 0.5; sfx('curtain', 0.6); tw(a, 'r', PI * 2.5, 1.25, 'in'); for (i = 0; i < 4; i++) { yield [0.52, 0.3, 0.2, 0.16][i]; k.play(P, i & 1 ? 'idle' : 'skid', 0.2); sfx('whoosh_s', 0.7 + i * 0.2, 0.7); }
      yield 0.08; sfx('silence', 1, 0.8); a.r = PI / 2; yield 0.42; tw(a, 'k', 0, 0.3, 'in'); yield 0.31; wipe(S); E.off = false; E.vib = 12; sfx('string', 0.6); S.o.noline = false; k.shake(3); k.puff(90, 0, true); yield 0.5; tw(E, 'w', 1, 0.3); tw(E, 'hang', 0, 0.2); k.play(V, 'bow'); yield 0.7; k.play(V, 'idle'); k.play(P, 'idle'); tw(E, 'w', 0.3, 0.4); yield 0.3;
    },
    // lost: you cut the line in two, and it is only a line. Behind you somebody unfolds, once, twice, and he is as high as the page.
    // won: you catch the line and fold him: in half, in half, in half, and put your foot on what is left.
    wrapped: function* (S, res, api) {
      var k = S.kit, P = S.P, V = S.V, E = state(S), d = V.x > P.x ? 1 : -1, x, u, i, q, y; clean(E); wipe(S, 1); tw(E, 'hang', 0, 0.1); thin(E, 0.2); k.face(P, V.x); H.near(S, 1.3, 90); yield 0.25; E.p = stand(V.x);
      if (res.won !== 'p') {
        x = V.x; k.play(P, 'tell_S', 0.25, 0, 3); yield 0.3; k.go(P, x - d * 32, 0.12, k.eIn); k.cut(P, 'strike', 0.11); P.trail = 0.1; yield 0.11; sfx('screen_cut', 1.3); k.hold(0.05); E.off = true; u = { a: 0, b: 0, y: -54, n: 0 };
        draw(S, function (g, ox, fy) { var c = u.a; line(S, g, ox, fy, [[x - d * 2, 0], [x - d * 2 + d * 26 * c, -26 * (1 - c) - 1]], 3); line(S, g, ox, fy, [[x + d * 4 * c, mix(-30, -1, u.b)], [x + d * (2 + 30 * u.b), mix(-54, -2, u.b)]], 3); if (u.n < 9) face(g, x + d * 12 * u.b - ox, fy + u.y, 1 - u.b * 0.3, 1); });
        tw(u, 'b', 1, 0.3, 'in'); tw(u, 'y', -4, 0.34, 'in'); yield 0.2; tw(u, 'a', 1, 0.25, 'in'); sfx('string', 0.5, 0.4); yield 0.3; k.play(P, 'stand', 0.4); H.near(S, 1, 90); sfx('silence', 1, 0.7); yield 0.75;      // that was all of him. Quiet
        q = { s: 0, w: 0, h: 0, r: 0 }; y = P.x - d * 30; V.flip = d < 0; k.play(V, 'stand'); u.n = 9;
        draw(S, function (g, ox, fy) { var i = q.s, W = [5, 5, 19, 19, 0][i], T = [6, 26, 26, 104, 0][i]; if (i === 4) { paper(g, sheet(S, V), y - ox, fy, q.w, { s: 1.95 }); return; } box(g, INK, y - W - 1.5 - ox, fy - T - 1.5, W * 2 + 3, T + 2); box(g, BONE[5], y - W - ox, fy - T, W * 2, T); for (var j = 1; j < 5; j++) box(g, BONE[3], y - W + h(j, i, 95) * W - ox, fy - T + T * j / 5, W, 0.5 + T / 60); box(g, RED[3], y - W - ox, fy - T, 2, T); }, true);
        for (i = 1; i < 4; i++) { q.s = i; sfx('curtain', 1.7 - i * 0.3, 0.7); k.shake(i * 0.6); yield 0.2; } V.flip = d < 0; q.s = 4; q.w = 0.1; tw(q, 'w', 1, 0.2, 'out'); sfx('door_burst', 0.8, 0.5); yield 0.45; k.play(P, 'turnaway', 0.2, 0, 1); yield 0.18; P.flip = d > 0; k.play(P, 'stagger', 0.3, 0, 1); k.play(V, 'tell_S', 0.24, 0, 3); yield 0.34;
        k.cut(V, 'strike', 0.08); yield 0.08; api.hit(); P.white = 40; P.hurt = 0.3; k.hold(0.14); k.shake(8); sfx('cut_big', 0.6); k.line(P.x - d * 40, -70, P.x + d * 50, -4, 7, 0.3, 23, 23); k.blood(P.x, -22, 14, H.rad(d, 0.4)); k.play(P, 'flung'); k.hop(P, P.x + d * 34, 34, 0.5); P.land = 'tumble'; yield 0.52; k.shake(3); yield 0.3; tw(q, 'w', 0, 0.16, 'in'); sfx('curtain', 1.4, 0.6); yield 0.17; wipe(S); k.play(P, 'rise', 0.5); yield 0.35;
        wipe(S); clean(E); E.w = 0; V.x = V.px = P.x > 90 ? P.x - 66 : P.x + 66; k.face(V, P.x); k.face(P, V.x); E.vib = 9; sfx('string', 0.8, 0.7); yield 0.4;
      } else {
        x = P.x + d * 21; k.play(P, 'guard', 0.2, 0, 1); to(E, rod(V.x + d * 40, -30, V.x - d * 14, -24), 0.2); yield 0.24; to(E, rod(x + d * 48, -24, x - d * 6, -20), 0.09, 'in'); sfx('whoosh_s', 1.3); yield 0.05; k.play(P, 'catch', 0.24, 0, 2); yield 0.04; sfx('lock', 0.9); k.hold(0.08); E.vib = 14; H.near(S, 1.6, x + d * 6); yield 0.3; E.vib = 12; sfx('string', 1.1, 0.6); yield 0.25;      // you have him. He does not like it
        function folded(n, w, y) { return shape(function (u) { var t = u * n, a = (t % 1), i = M.floor(t), z = i & 1 ? 1 - a : a; if (u >= 1) { z = n & 1 ? 1 : 0; i = n - 1; } return [x - w / 2 + w * z, y - i * 2.6]; }); }
        E.mask = { x: x, y: -44, w: 0.9, s: 1 }; for (i = 0; i < 3; i++) { k.play(P, i & 1 ? 'catch' : 'graspwrist', 0.2, 1, 2); to(E, folded([2, 4, 8][i], [30, 17, 9][i], -18 + i), 0.13, 'in'); tw(E.mask, 'w', [0.7, 0.4, 0.12][i], 0.13); tw(E.mask, 'y', [-36, -32, -30][i], 0.13); yield 0.13; sfx('guard_break', 1.2 + i * 0.25, 0.7); k.shake(1.5); E.vib = 1; yield 0.2; }
        k.play(P, 'offhand', 0.3, 0, 1); x = P.x + d * 14; to(E, folded(8, 9, -2), 0.24, 'in'); tw(E.mask, 'x', x, 0.24); tw(E.mask, 'y', -26, 0.24, 'in'); H.near(S, 1.2, x); yield 0.4; k.play(P, 'axe', 0.36, 0, 2); yield 0.34;      // laid down, neatly. And the heel
        E.mask.y = -4; E.mask.x = x + d * 13; V.x = V.px = x; api.hit(); to(E, folded(8, 13, 0).map(function (p) { return [p[0], p[1] * 0.25 - 1]; }), 0.04); k.hold(0.13); k.shake(6); k.ring(x, -2, 34, 0.3, 0.24, 23, 4); k.puff(x - 8, -80, true); k.puff(x + 8, 80, true); sfx('stone', 0.7); sfx('hit', 0.6); yield 0.55;
        k.play(P, 'idle', 0.3); H.near(S, 1); V.x = V.px = x + d * 48; to(E, zig(V.x - 5, 0, V.x + 3, -40, 9, 5), 0.34, 'out'); tw(E.mask, 'x', V.x + d * 6, 0.34); tw(E.mask, 'y', -44, 0.34, 'out'); sfx('string', 0.7, 0.8); yield 0.5; E.vib = 4; to(E, zig(V.x, 0, V.x, -54, 3, 5), 0.2); yield 0.35;      // he comes up creased
      }
      clean(E);
    }
  });
/*ENDS*/
  // ---------------------------------------------------------------- a stage is won. He falls, and he stays down, for as long as it takes to believe it. Then the cut that beat him goes on, through the wall,
  // the light and the ground: it was a picture, and he stands in the next one and bows. o.size: how far the cut goes on
  L.on('won', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, z = o.size || 0, b = o.blow || 'S', n = M.min(7, (o.n || S.o.room) + 1), u = { k: 0 }, d = V.x > P.x ? 1 : -1, x, i;
    if (S.o.room === 7) { wipe(S, 1); clean(state(S)); state(S).w = 1; state(S).hang = 0; } H.near(S, 1.25); V.flip = d > 0; k.play(V, 'death', 0.8); sfx('land', 0.6); yield 0.7; k.play(P, 'stand', 0.4); sfx('silence', 1, 0.8); yield 0.8 + z * 0.3; if (S.o.room >= n) return; x = V.x;
    draw(S, function (g, ox, fy) {
      var i, j, a, q, K1 = u.k * (170 + 60 * z), w = 2 + 2 * u.k; if (S.o.room === n || S.o.rip && S.o.rip.k > 0.12) return;
      if (b === 'S') { q = []; for (j = -12; j < 13; j++) q.push([x + j / 12 * K1 * 0.62 + (h(j, 0, 5) - 0.5) * 9, -20 + j / 12 * K1]); line(S, g, ox, fy, q, w, BONE); }
      else if (b === 'G') for (i = 0; i < 9 + 3 * z; i++) { a = i * 2.4; q = []; for (j = 0; j < 6; j++) q.push([x + M.cos(a + (h(i, j, 6) - 0.5) * 0.5) * j * K1 / 5, -20 + M.sin(a + (h(i, j, 7) - 0.5) * 0.5) * j * K1 / 5]); line(S, g, ox, fy, q, w, BONE); }
      else for (i = 0; i <= z + 1; i++) { q = []; for (j = 0; j < 40 * u.k; j++) q.push([x + M.cos(j / 6.2 + i) * (34 + i * 26 + h(j, i, 8) * 5), -34 + M.sin(j / 6.2 + i) * (34 + i * 26 + h(j, i, 9) * 5)]); if (q.length > 1) line(S, g, ox, fy, q, w, BONE); }
    });
    H.near(S, 1); for (i = 1; i < 4; i++) { tw(u, 'k', i / 3, 0.09, 'out'); sfx('crack', 0.7 + i * 0.15); k.shake(i * (0.8 + z * 0.5)); if (i === 2) { k.play(P, 'skid', 0.2); P.flip = !P.flip; } yield 0.26 - i * 0.04; } P.flip = d < 0; yield 0.2;
    if (L.rooms[n] && L.rooms[n].enter) {                                  // the picture heals behind him as he gets up, and the next room comes as only it can
      yield 0.25; H.loose(S, 1); k.play(V, 'rise', 0.5); tw(u, 'k', 0, 0.45, 'in'); sfx('crack', 1.6, 0.5); yield 0.5; S.fx.front.length = S.fx.back.length = 0; yield* S.settle(); yield* L.rooms[n].enter(S); if (S.o.room !== n) L.go(S, n); yield 0.4; return;
    }
    V.sink = P.sink = true; k.lift(V, 250, 0.7, k.eIn); k.lift(P, 26, 0.3, k.eIn); k.play(P, 'fall'); sfx('door_burst', 0.7 - z * 0.15, 0.8); if (z > 0.6) sfx('thunder', 0.6, 0.7); k.shake(4 + 3 * z);
    yield* L.tear(S, n, { x: x, y: -20, way: { S: 'cut', G: 'burst', F: 'ring' }[b], sec: 0.75 }); P.sink = V.sink = false; V.airborne = false; k.halt(V); P.y = -14; k.lift(P, 0, 0.14, k.eIn); yield 0.14; k.play(P, 'land'); k.puff(P.x, 40, true);
    if (n === 7) { wipe(S, 1); clean(state(S)); state(S).w = 1; state(S).hang = 0; } V.y = 0; V.x = V.px = P.x + d * 62; V.flip = d > 0; k.play(V, 'bow'); yield 0.9;
  });

  // The end of him. You go round to the side of it: seven painted cards and a card with a mask on. One finger. Then his face, which was as thin as a plate, and behind it nothing.
  L.on('unmask', function* (S) {
    var k = S.kit, P = S.P, V = S.V, E, C = [], i, a = { n: 6, k: 0, r: 0, w: 1, o: 0, s: 7, x: 90, y: -58, f: 0 }, v = { w: 1, r: 0, b: 1 }; if (S.o.room !== 7) L.go(S, 7); E = state(S); V.alpha = 0; clean(E); wipe(S, 1); E.w = 1; E.hang = 0; P.flip = false; V.flip = true; H.near(S, 1, 90); k.go(P, 58, 0.4); k.go(V, 122, 0.4); k.play(V, 'kneel', 0.5); k.play(P, 'stand', 0.4); sfx('silence', 1, 0.8);
    for (i = 0; i < 7; i++) { C.push({ q: other(S, i + 1, 1), x: 90, w: 1, h: 1.1, y: 0, r: 0 }); yield 0.1; } E.off = true;
    draw(S, function (g, ox, fy) { var i, c; for (i = 6; i >= a.n; i--) { c = C[i]; if (c.y > 199) continue; g.save(); g.translate(c.x - ox, fy + c.y); g.rotate(c.r); g.transform(c.w, 0.2 * (1 - c.w), 0, c.h, 0, 0); box(g, INK, -93 , -203, 186, 266); g.drawImage(c.q, -90, -200); g.restore(); g.save(); g.translate(c.x - ox, fy + c.y); g.rotate(c.r); g.transform(1, 0, 0, c.h, 0, 0); if (c.w < 0.9) box(g, BONE[3], -90 * c.w - 2, -203 - 24 * (1 - c.w), 2, 262); g.restore(); } }, true);
    draw(S, function (g, ox, fy) { if (v.b) paper(g, sheet(S, V), V.x - ox, fy, v.w, { r: v.r }); });
    S.o.noline = true; S.o.bare = 9; k.play(V, 'stand', 0.5); for (i = 5; i >= 0; i--) { a.n = i; sfx('type', 1.4 - i * 0.12, 0.8); yield 0.1; } yield 0.25; sfx('curtain', 0.5); C.forEach(function (c, i) { tw(c, 'x', 42 + i * 17, 1.1); tw(c, 'w', 0.16, 1.1); tw(c, 'h', 0.5, 1.1); tw(c, 'y', -27, 1.1); }); k.play(P, 'walk'); P.flip = true; k.go(P, 15, 1.1, k.eLin); k.go(V, 166, 1.1); tw(v, 'w', 0.4, 1.1); yield 1.15; P.flip = false; k.play(P, 'stand', 0.2); yield 0.4;
    k.play(P, 'pushaside', 0.5, 0, 1); yield 0.45; for (i = 0; i < 7; i++) { tw(C[i], 'r', 1.32 - i * 0.03, 0.5, 'in'); tw(C[i], 'x', C[i].x + 14, 0.5, 'in'); tw(C[i], 'y', -8, 0.5, 'in'); sfx('guard_break', 1.3 - i * 0.12, 0.7); k.shake(1 + i * 0.4); yield 0.2; } k.play(P, 'stand', 0.4); yield 0.2;
    tw(v, 'r', 0.3, 0.25, 'out'); sfx('stone', 0.6); k.shake(4); yield 0.3; tw(v, 'r', -0.16, 0.4); yield 0.4; tw(v, 'r', 0, 0.4); C.forEach(function (c, i) { tw(c, 'y', 200, 0.6 + i * 0.06, 'in'); }); sfx('whoosh_s', 0.4, 0.6); yield 0.7;      // he sways. He stands. He is the last one
    draw(S, function (g, ox, fy) {
      var X = mix(V.x, a.x, a.k) - ox, Y = fy + mix(-49, a.y, a.k), s = mix(1, a.s, a.k), i, r = 95 * a.k * (1 - a.o), p; if (a.k <= 0) return; for (i = -r * 0.72; i < 130 * a.k * (1 - a.o) && r > 3; i += 2) { p = i < r * 0.4 ? r * 0.62 * M.sqrt(1 - M.min(1, i * i / r / r / 0.53)) : 0; p = M.max(p, i > r * 0.3 ? M.min(r, r * 0.42 + (i - r * 0.3) * 1.1) : 0); box(g, INK, X - p - 7 * h(i | 0, M.floor(S.st.clock * 6) % 3, 5), Y + i, 2 * p + 12 * h(i | 0, M.floor(S.st.clock * 6) % 3, 6), 2); }
      p = shape(function (u) { var c = u * 7.4 + 0.4, w = 1 - a.f, z = u > 0.8 ? (u - 0.8) * 5 : 0; return [X + ox + (M.cos(c) * 34 + z * 16) * w * a.k + a.f * (M.sin(u * 23) * 20 * (1 - u * 0.5)), (Y - fy + 56 + M.sin(c) * 11 + z * 54 + M.sin(S.st.clock * 2 + u * 5) * 1.5) * w - a.f * (2 + 7 * M.abs(M.sin(u * 9)))]; }); if (a.k > 0.9) line(S, g, ox, fy, p, mix(11, 5, a.f));
      if (a.w > 0.015) face(g, X, Y, M.cos(a.r) * a.w, s, M.cos(a.r) < 0); else { box(g, INK, X - 2, Y - 7 * s, 4, 14 * s); box(g, BONE[5], X - 1, Y - 6.6 * s, 2, 13.2 * s); }
    });
    tw(a, 'k', 1, 0.7); sfx('whoosh_f', 0.4, 0.6); yield 0.4; v.b = 0; P.alpha = 0; yield 0.9; sfx('mask_off', 0.7); tw(a, 'r', PI / 2, 1.7); yield 1.7; sfx('silence', 1, 1); yield 0.8;      // edge-on. That was all his face ever was
    tw(a, 'o', 1, 0.35, 'in'); sfx('candle_out', 0.6); tw(a, 'r', PI * 0.86, 0.9); yield 1.3;
    k.play(P, 'stand'); P.x = P.px = 52; P.alpha = 1; tw(a, 'f', 1, 0.6, 'in'); sfx('curtain', 0.7, 0.7); yield 0.15; tw(a, 's', 1, 0.6); tw(a, 'x', 124, 0.6); tw(a, 'y', -4, 0.6, 'in'); tw(a, 'r', PI * 0.58, 0.6); yield 0.6; sfx('glass_clink', 0.7); S.o.noline = false; k.puff(90, 10, false); yield 0.5; k.play(P, 'walk'); k.go(P, 68, 0.4, k.eLin); yield 0.4; k.play(P, 'lookhands7', 1.4, 0, 2); yield 1.3;
  });

  // ================================================================ the fortress. He kneels: and his shadow stands up behind him, twice his height, and takes the red with it.
  var RG = R.Rig7, GREY = null, OVER = { h: [-0.4, 11.2], n: [0.8, 20.2], b: -0.4, f: [4, 0], g: [-4, 0], a: [-3, 9.4], l: 0, in: 2, s: 205, o: [5, 9.6], r: 0 }, W = null;
  function pose(n, dur, o, l) { RG.clip(n, dur, o); RG.POSE.player[n] = l.map(function (q) { var r = {}, k; for (k in OVER) r[k] = OVER[k]; for (k in q) r[k] = q[k]; return r; }); RG.POSE.rival[n] = RG.POSE.rival.stand.slice(0, 1); }
  pose('le_away', [300, 120, 700], { quiet: true, fast: 0.1 }, [{ of: 1 }, { o: [-6, 22], of: 1, r: -4 }, { o: [-13.4, 21.4], of: 1, r: -6 }]);
  pose('le_empty', [500, 900, 900], { quiet: true, fast: 0.2 }, [{ in: 1, o: [13, 16], of: 1 }, { in: 1, a: [7.6, 14], o: [9.6, 13.8], fg: 1, r: -28 }, { in: 1, a: [7, 12], o: [9.6, 14.6], fg: 1, r: -34 }]);
  function gun(g, x, y, d) { box(g, INK, x - (d < 0 ? 8 : 0), y - 1.5, 8, 2.5); box(g, INK, x - 1, y, 2.5, 4); box(g, BONE[4], x + d * 4 - 1, y - 1.5, 2, 0.5); }
  function hand(a, i) { var q = RG.stateOf(a).P; return [a.x + (a.flip ? -1 : 1) * q[i], a.y - q[i + 1]]; }
  function hang(S) {                                                    // this scene's own drawings, as long as this fight is on the stage
    var st = S.st, q = S.fx = { back: [], front: [] }, X = S.kit.actor('r1', S.V.x, S.V.flip), i; if (!GREY) { GREY = new Uint8Array(256); for (i = 0; i < 256; i++) GREY[i] = i; RED.forEach(function (c, i) { GREY[c] = P7.stone[M.min(P7.stone.length - 1, i)]; }); }
    function run(l) { return function (g, ox, fy) { if (S.fx !== q || R.Scenes.nfight.stage !== S) { st.behind = st.front = st.each = null; S.V.map7 = null; return; } l.forEach(function (f) { f(g, ox, fy); }); }; }
    st.behind = run(q.back); st.front = run(q.front); W = { X: X, x: S.V.x + 14, s: 1.9, sy: 0, red: 0, lean: 0, cut: 0, dy: 0, tail: 0 }; S.kit.play(X, 'stand'); st.each = function (dt) { S.kit.step(X, dt); };
    function draw(g, ox, fy, over) {                                    // over: what is left of the scarf lies on the ground, not behind it
      var w = W, low = w.cut > 0.5 || w.sy < 0.3 && w.red === 1, d = X.flip ? -1 : 1, p, y = (9 - (X.eyeY || 50)) * w.s * w.sy, x = w.x + d * ((X.eyeX || 6) - 4) * w.s - w.lean * y; if (w.sy < 0.02 || over && !low) return; p = over ? 0 : sheet(S, X, 0, 2, BONE[3]);
      if (over) p = 0; else if (!w.cut) paper(g, p, w.x - ox, fy, w.s, { s: 1, sy: w.s * w.sy, sk: -w.lean }); else { paper(g, p, w.x - ox, fy, w.s, { sy: w.s * (1 - w.dy), clip: [0, 143, 260, 200] }); paper(g, p, w.x + d * w.cut * 40 - ox, fy + w.cut * 34, w.s, { sy: w.s, r: d * w.cut * 1.3, clip: [0, 0, 260, 143] }); } y = mix(y, -3, w.cut); x -= d * w.cut * 44;
      if (w.red > 0 && low === !!over) line(S, g, ox, fy, shape(function (u) { var t = S.st.clock; return [mix(mix(x + M.cos(u * 9) * 7, x - d * (u - 0.4) * 76, cl(u * 2.5 - 0.6, 0, 1)), S.V.x, (1 - w.red) * u), mix(y + M.sin(u * 9) * 3 + (u > 0.3 ? M.sin(t * 2.6 - u * 6) * 9 * u + 16 * u * (1 + w.tail * 3) : 0), -26, (1 - w.red) * u)]; }).map(function (q) { q[1] = low ? -2.5 - 5 * M.abs(M.sin(q[0] * 0.21)) : M.min(-2, q[1]); return q; }), 5, low && ST.hue === 1 ? [0, 0, 0, RED[0], RED[1]] : RED);
    }
    q.back.push(draw); q.front.push(function (g, ox, fy) { draw(g, ox, fy, 1); });
    return W;
  }
  function go(S, z, x) { H.near(S, z, x === undefined ? 90 : x); }
  R.Fort.on('liar', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w; S.o.deed = true; S.o.noline = false; V.alpha = P.alpha = 1; V.map7 = null; w = hang(S); k.go(P, 50, 0.4); k.go(V, 98, 0.4); P.flip = false; V.flip = w.X.flip = true; w.x = 138; k.play(V, 'kneel', 0.5); k.play(P, 'idle', 0.3); go(S, 1.2, 80); sfx('land', 0.6); yield 0.6; if (S.o.room !== 7) yield* L.tear(S, 7, { x: 98, y: -20, way: 'ring', sec: 0.6 }); S.o.bare = 9; yield 0.5;      // whichever picture it was: under it is nothing
     
      sfx('curtain', 0.35, 0.9); go(S, 1); w.red = 0.02; tw(w, 'sy', 1, 1.3); yield 0.5; V.map7 = GREY; tw(w, 'red', 1, 0.8); sfx('whoosh_f', 0.5, 0.5); yield 0.9; tw(w, 'lean', 0.12, 0.7); yield 0.4;
    },
    wait: function (S, dt) { if (W && S.fx) { W.t = (W.t || 0) + dt; W.lean = 0.12 + 0.05 * M.sin(W.t * 0.7); W.x = 138 - M.min(8, W.t * 0.8); } },      // it leans over him, and over you, a little further all the time
    // red. You cut the one that kneels: two sheets of paper. Nothing in the red but paper. His shadow bows to you, turns to go, and only then it has been cut, too.
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = W, u = { a: 0, b: 0 }, i; tw(w, 'lean', 0.05, 0.3); k.play(P, 'tell_S', 0.4, 0, 3); yield 0.5; k.go(P, V.x - 36, 0.12, k.eIn); k.cut(P, 'strike', 0.11); yield 0.11; sfx('cut_big', 0.7); sfx('screen_cut', 0.8); k.line(V.x - 40, -10, V.x + 44, -34, 5, 0.3, 23, 23); k.shake(5); k.hold(0.14); ST.pour('break', V.x, -20, 1.5); V.alpha = 0;
      S.fx.front.push(function (g, ox, fy) { var q = sheet(S, V); paper(g, q, V.x + u.b * 6 - ox, fy, 1, { sy: 1 - 0.94 * u.b, clip: [0, 148, 260, 200] }); paper(g, q, V.x + 30 * u.a - ox, fy - 26 * M.sin(u.a * PI) - 16 * u.a, M.cos(u.a * 11), { r: u.a * 1.6, sy: 1 - 0.5 * u.a, clip: [0, 0, 260, 148] }); });
      tw(u, 'a', 1, 1.7, 'out'); yield 0.4; sfx('curtain', 1.8, 0.6); tw(u, 'b', 1, 0.7, 'in'); yield 1.1; k.play(P, 'stand', 0.4); yield 0.5;      // it flutters. It does not bleed
      k.play(w.X, 'bow'); sfx('bow', 0.7, 0.6); yield 1.1; k.play(w.X, 'walk'); w.X.flip = false; for (i = 0; i < 3; i++) { sfx('step', 0.4, 0.7); tw(w, 'x', w.x + 4, 0.32, 'lin'); yield 0.34; } k.play(w.X, 'stand', 0.2); sfx('silence', 1, 0.9); yield 0.6;
      sfx('cut_big', 0.5, 0.8); k.line(w.x - 70, -34, w.x + 60, -62, 3, 0.2, 23, 23); w.cut = 0.03; k.shake(2); yield 0.7; tw(w, 'cut', 1, 0.9, 'in'); yield 0.55; tw(w, 'dy', 0.97, 0.7, 'in'); tw(w, 'tail', 1, 0.5); sfx('deathblow', 0.6, 0.7); yield 0.5; k.shake(5); sfx('land', 0.4); yield 1.2;
    },
    // gold. You give him your hand, and the whole picture turns to gold. It is too much gold: it tears like wrapping paper. Under it he has gone, and so has your sword.
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = W, u = { k: 0, g: 0 }, i; k.play(P, 'sheathe7', 0.9); yield 0.7; k.walk(P, V.x - 40); yield 0.3; k.halt(P); k.go(P, V.x - 38, 0.1); k.play(P, 'offhand', 0.8, 0, 2); k.play(V, 'takehand', 0.8, 0, 2); go(S, 1.3); yield 0.8; ST.pour('letup', V.x - 17, -22, 2.2); sfx('heal', 0.8); k.play(P, 'offhand', 1, 2, 5); k.play(V, 'takehand', 1, 2, 5); tw(w, 'lean', 0, 1); yield 1.1; go(S, 1);
      for (i = 0; i < 4; i++) { k.lift(V, i & 1 ? 0 : -2, 0.12); k.lift(P, i & 1 ? 0 : -1.5, 0.12); sfx('clank', 1.4 + i * 0.1, 0.3); yield 0.16; } V.y = P.y = 0; yield 0.5;      // shaken, warmly, and once too often
      S.fx.back.unshift(function (g, ox, fy) { var i, a, s, c = u.k * u.k * 170 + 2; if (!u.k) return; g.save(); g.beginPath(); for (s = -1; s < 2; s += 2) for (i = -14; i < 15; i++) { a = i * s * 21; g.lineTo(q2(90 - a * 0.5 + s * -c * (0.8 + 0.5 * h(i, s, 5))), q2(fy - 60 + a)); } g.closePath(); g.lineWidth = 5; g.strokeStyle = R.Pal.hex[ST.HUES[2][6]]; g.stroke(); g.clip(); try { show(S, S.o.room, g, S.st.clock, ox, fy, 1); } finally { g.restore(); } });
      S.fx.front.push(function (g, ox, fy) { var i, y; if (u.k > 0 && u.k < 1) for (i = 0; i < 26; i++) { y = h(i, 1, 6) * 260 + u.k * 90 * h(i, 3, 6); box(g, ST.HUES[2][3 + (i & 3)], 90 + (h(i, 2, 6) - 0.5) * 300 * u.k + M.sin(u.k * 9 + i) * 6, y, 3 + 9 * M.abs(M.sin(u.k * 14 + i)), 3 + h(i, 4, 6) * 9); } if (u.g) paper(g, sheet(S, V), V.x + u.g * 20 - ox, fy, 1 - u.g, {}); if (u.s) { i = [w.x + (w.X.flip ? -15 : 15), -62]; line(S, g, ox, fy, [i, [i[0] - 44, i[1] - 34]], 2.5, BONE); } });
      sfx('screen_cut', 0.6); sfx('curtain', 1.4); k.shake(4); u.g = 0.01; V.alpha = 0; tw(u, 'k', 1, 1.1, 'in'); yield 0.35; tw(u, 'g', 0.99, 0.35); w.X.flip = false; k.play(w.X, 'walk'); u.s = 1; k.play(P, 'le_empty'); P.x -= 0; yield 0.75; ST.set('', 0);
      for (i = 0; i < 6; i++) { sfx('step', 0.4, 0.7 - i * 0.08); tw(w, 'x', w.x + 24, 0.5, 'lin'); if (i === 3) { sfx('draw', 1.4, 0.3); k.play(w.X, 'taunt2', 0.8); } if (i === 4) k.play(w.X, 'walk'); yield 0.5; }      // your sword on his shoulder. He waves with it
    },
    // violet. He puts his little gun down before you and believes you. You help him up, you say it is over, you walk away, and you do what he does.
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = W, a = { x: V.x - 10, y: -3, on: 1, hole: 0, sy: 1, f: 0 }, i, q; tw(w, 'lean', 0, 0.5); tw(w, 'x', 152, 2);
      S.fx.front.push(function (g, ox, fy) {
        var q; if (a.on === 1) gun(g, a.x - ox, fy + a.y, 1); else if (a.on === 2) { q = hand(P, 16); gun(g, q[0] - ox, fy + q[1], a.f ? (P.flip ? 1 : -1) : P.flip ? -1 : 1); }
        if (a.hole) { q = sheet(S, V); q.g.globalCompositeOperation = 'destination-out'; K.torn(q.g, 130, 142, 5); q.g.fill(); q.g.globalCompositeOperation = 'source-over'; paper(g, q, V.x - ox, fy, 1, { sy: a.sy }); }
      });
      sfx('clank', 1.3, 0.6); tw(a, 'x', P.x + 15, 0.6, 'out'); yield 0.8; k.play(P, 'sheathe7', 0.7); yield 0.6; k.play(P, 'offhand', 0.5, 0, 1); a.on = 2; sfx('tick', 0.8); yield 0.35; k.walk(P, V.x - 40); yield 0.35; k.halt(P); k.play(V, 'takehand', 0.8, 0, 4); k.play(P, 'offhand', 0.7, 1, 5); yield 0.8; k.play(V, 'stand', 0.3); k.play(w.X, 'bow', 1.2); yield 0.4;      // even his shadow bows
      P.flip = true; k.walk(P, 34); q = (P.x - 34) / 40; for (i = 0; i < 3; i++) { sfx('step', 0.8, 0.6); yield q / 3; } k.play(V, 'bow', 0.6, 0, 1); k.play(P, 'le_away'); a.f = 1; go(S, 1.4, 68); sfx('silence', 1, 0.9); yield 0.75;
      sfx('final_blow', 1.3); sfx('clang', 0.5, 0.8); k.shake(6); q = hand(P, 16); k.spark(q[0] + 9, q[1] - 1, 14, 0, 0.5, 300, 23, 22); k.line(q[0] + 8, q[1] - 1, V.x, -28, 2, 0.14, 23, 23); k.hold(0.12); V.alpha = 0; a.hole = 1; k.play(V, 'stand'); ST.pour('betray', V.x, -28, 1.3); yield 0.8; go(S, 1); k.play(V, 'lookhands7', 0.9, 0, 2); yield 1.1;      // he looks at the hole. One sees the wall through it
      tw(a, 'sy', 0.03, 0.5, 'in'); sfx('curtain', 0.8, 0.8); yield 0.35; k.play(w.X, 'kneel', 0.5); yield 0.35; tw(w, 'sy', 0.025, 0.9, 'in'); sfx('whoosh_f', 0.4, 0.6); yield 0.6; a.on = 1; a.x = hand(P, 16)[0]; a.y = -18; tw(a, 'y', -3, 0.25, 'in'); k.play(P, 'le_away', 0.3, 0, 0); yield 0.26; sfx('clank', 0.8, 0.6); yield 1;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
