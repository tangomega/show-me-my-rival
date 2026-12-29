// SHOW ME MY RIVAL 2.0 - the way in (scene 'nenter'): the wall without an end, one door exactly your size, and from inside that door is one of thousands. The first night whole, later nights short, and a touch skips it once it has been seen.
// Whoever has just watched the opening has already walked in (R.Opening.walked): then the first night goes on from inside.
//   E.go('nenter', { first: true (the whole of it), seed: a number (later the wall stands the other way round every other night), skip: true (may be skipped the first time too), done() })
// The pictures are plates (tools/night/endless/enter.js): e1 e2 e4 far away, e5 near, e6 looking up, e7 at the door, i0 to i6 from inside, each from further off.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, E, En = R.Endless, IN = ['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6'], LONG = [['e1', 2.6], ['e2', 2.2], ['e4', 2.2], ['e5', 1.7], ['e6', 1.9], ['e7', 3], ['', 0.6], ['in', 7.6]], INSIDE = [['', 0.6], ['in', 7.6]], SHORT = [['e4', 1.3], ['e7', 2.4], ['', 0.4], ['in', 4.6]];
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function ss(a, b, x) { x = M.max(0, M.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  // you, seen from behind, h pixels high: a hood, a cloak, two feet, a sword
  function back(g, x, y, h, st, dark) {
    var w0 = R.Pal.R7.wood, rimC = R.Grit.ink('petrol')[3], i, j, a, v, w, t, q, L; x = M.round(x); y = M.round(y);
    for (j = 0; j < h; j++) for (i = -M.ceil(h * 0.3); i <= h * 0.3; i++) {
      a = i / h; v = (j + 0.5) / h; t = 1; if (v > 0.8) { q = (v - 0.885) / 0.115; w = q * q < 1 ? 0.085 * M.sqrt(1 - q * q) : -1; t = 2; } else if (v > 0.72) w = 0.06 + (0.8 - v) * 1.1; else if (v > 0.13) w = 0.15 + (0.72 - v) * 0.09; else { L = a < 0 ? st & 1 : !(st & 1); w = M.abs(M.abs(a) - 0.07) < 0.038 && (v > 0.035 || !L) ? 9 : -1; t = 0; }
      if (M.abs(a) > w) { if (v > 0.2 && v < 0.62 && M.abs(a - 0.17 - (0.62 - v) * 0.14) < 0.013) R.D.rect(g, x + i, y - j - 1, 1, 1, S.BONE); continue; }
      q = w < 1 && v > 0.14 && (w - M.abs(a)) * h < 1.1; R.D.rect(g, x + i, y - j - 1, 1, 1, dark ? q ? rimC : S.INK : w0[q ? v > 0.7 ? 5 : 4 : M.abs(a - 0.02) < 0.012 && v < 0.7 ? 0 : v < 0.45 && S.fl(i * 3, j) > 0.62 ? 2 : t]);
    }
  }
  var sc = {
    enter: function (o) { E = R.Engine; sc.o = o; sc.t = 0; sc.i = 0; sc.n = 0; sc.shut = false; sc.over = false; sc.list = o.first ? R.Opening && R.Opening.walked ? INSIDE : LONG : SHORT; if (R.Opening) R.Opening.walked = false; sc.mir = !o.first && !!(o.seed & 1); En.load(sc.list.map(function (q) { return q[0]; }).filter(function (n) { return n && n !== 'in'; }).concat(IN)); try { R.Audio.music('bonfire', 2); } catch (e) { /* silent */ } sfx('gust', 0.5, 0.8); },
    update: function (dt) {
      if (sc.over) return; var q = sc.list[sc.i], a = sc.t, inside = q[0] === 'in', step = inside ? 0.588 : 0.294; sc.t += dt;
      if (q[0] && q[0] !== 'e6' && M.floor(a / step) !== M.floor(sc.t / step) && !sc.shut) sfx('step', inside ? 1.1 : 0.8, inside ? M.max(0.1, 0.8 - sc.t / q[1]) : 0.5);
      if (inside && !sc.shut && sc.t > q[1] - 1.7) { sc.shut = true; sfx('boom', 0.5, 1); sfx('guard_break', 0.5, 0.7); }
      if (sc.t >= q[1]) { if (sc.i + 1 >= sc.list.length) { sc.end(); return; } sc.i++; sc.t = 0; q = sc.list[sc.i][0]; if (q === '') sfx('boom', 0.6, 1); else if (q !== 'in') sfx('boom', 0.5 + sc.i * 0.04, 0.6 + sc.i * 0.06); if (q === 'in') sfx('gust', 0.4, 0.5); }
    },
    end: function () { if (sc.over) return; sc.over = true; sc.o.done(); },
    draw: function (g) {
      var q = sc.list[sc.i], n = q[0], P = R.PLATES, h = E.H, off = M.max(0, M.min(390 - h, 356 - h)), p, z, x, u, D, k, l, m, f, st = M.floor(sc.t * 3.4), mx = function (v) { return sc.mir ? 179 - v : v; };
      if (!n) { R.D.rect(g, 0, 0, 180, h, S.INK); return; }
      if (n !== 'in') {
        p = P[n]; z = n === 'e7' ? 26.4 / (26.4 - M.min(2.9, sc.t * 3 / q[1]) * 3) : 1 + sc.t * 0.012; x = n === 'e6' ? [90, 390] : p.door;
        En.film(g, [{ n: n, z: z, a: x, s: [x[0], x[1] - off] }], 0, h, n === 'e6' ? -1.5 + ss(0, 1.2, sc.t) * 1.7 : 0, sc.mir);
        if (n === 'e5' || n === 'e7') back(g, mx(p.me[0]), p.me[1] - off - (n === 'e5' ? sc.t * 4 : 0), p.me[2] * 8, st, false); else if (n !== 'e6') En.you(g, mx(p.me[0]), p.me[1] - off, st); return;
      }
      // inside: from one plate into the next, further and further from the door
      u = sc.t / q[1] * 7.6; D = 24 * M.exp(M.log(600 / 24) * ss(0.6, 5.7, u)); k = 0; while (k < IN.length - 2 && P[IN[k + 1]].D <= D) k++; l = [P[IN[k]], P[IN[k + 1]]]; f = M.log(D / l[0].D) / M.log(l[1].D / l[0].D); f = M.max(0, M.min(1, f)); off = M.round((390 - h) * 0.6);
      x = [l[0].door[0] + (l[1].door[0] - l[0].door[0]) * f, l[0].door[1] + (l[1].door[1] - l[0].door[1]) * f - off];
      En.film(g, l.map(function (e, i) { return { n: IN[k + i], z: e.D / D, a: e.door, s: x }; }), ss(0.15, 0.85, f), h, 0, sc.mir, sc.shut);
      m = P.i0.me; p = m[M.min(m.length - 1, M.floor(M.min(u, 5.5) * 4))]; z = 24 / D * m[0][2] * 8; if (z > 9) back(g, mx(x[0] + (m[0][0] - P.i0.door[0]) * 24 / D), x[1] + (m[0][1] - P.i0.door[1]) * 24 / D, z, sc.t * 3.4, true); else if (z > 1) En.you(g, mx(x[0] + (m[0][0] - P.i0.door[0]) * 24 / D), x[1] + 2, st);
      if (sc.shut) sc.dark(g, h);
    },
    // every opening shuts but one, and that one is red
    dark: function (g, h) { var y = M.round(h * 0.17); R.D.rect(g, 122, y, 2, 3, R.Pal.R7.cloth[5]); R.D.rect(g, 121, y + 3, 4, 1, R.Pal.R7.cloth[2]); },
    down: function () { if ((!sc.o.first || sc.o.skip) && sc.t + sc.i > 0.3) { sfx('select'); sc.end(); } }, key: function () { sc.down(); }, up: function () { /* nothing to press */ }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nenter = sc;
})(globalThis.RIVAL = globalThis.RIVAL || {});
