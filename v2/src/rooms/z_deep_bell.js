// SHOW ME MY RIVAL 2.0 - the Bell Tower goes up: the shaft, then the works that turn the bell, then the open top, where you stand over the fortress and the clouds. See z_deep.js.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.bell) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, PER = 240, W = 280, HH = 300;

  // ------------------------------------------------------------------ 1: the works
  function boards(X, Y, v) { var y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), e = md(X, 18), c = md(y, 86); if (c < 9) return c > 7.6 ? (f > 0.2 ? 4 : 1) : c < 1.4 ? 0 : s > 0.8 ? 2 : 1; e = md(X + y * 0.0, 18); if (e < 1.2) return 0; if (md(X * 0.9 + y, 120) < 7) return md(X * 0.9 + y, 120) > 5.6 ? 3 : s > 0.8 ? 2 : 0; return s > 0.86 ? 2 : s > 0.5 ? 1 : 0; }
  function frame(X, Y, v) {                                           // two uprights of timber at the sides, with braces: where the stairs were
    var a = M.abs(X - PER / 2), y = Y, s = st(X + v * 7, Y + v * 3), f = fl(X + v * 13, Y), u = a - 94, e = md(y, 120); if (u > 0 && u < 15) return u < 1.8 ? (f > 0.12 ? 5 : 0) : u > 13.4 ? 0 : M.abs(u - 7) < 2 && md(y, 30) < 4 ? 4 : s > 0.84 ? 2 : s > 0.5 ? 1 : 0; e = M.abs(M.abs(e - 60) * 0.5 - (a - 80) * 0.9 - 4); if (u <= 0 && a > 76 && e < 4) return e > 2.6 ? 4 : 0; return u > 15 ? (s > 0.9 ? 1 : 0) : -1;
  }
  var works = {
    keep: ['pale', 'low', 'shade', 'dusk', 'deck'],
    make: function () { return { boards: D.sheets(W, HH, boards), near: D.sheets(PER, PER, frame) }; },
    paint: function (p) {
      var fy = p.fy; K.fill(p.g, p.m[0], 0, 0, 180, fy + 60); p.put(p.q.boards, 90 - W / 2, 0, 0.35);
    },
    on: { near: function (p) {                                        // the wheels stand in the light: black, with a pale rim
      var a = p.t * 0.3 + (p.o.bell && p.o.bell.a || 0) * 0.8, x = -p.sx * 0.8, fy = p.fy;
      D.wheel(p, x + 2, fy - 152, 46, 22, a); D.wheel(p, x + 183, fy - 118, 42, 20, -a * 1.2); D.wheel(p, x + 14, fy - 76, 25, 13, -a * 1.85); D.wheel(p, x + 172, fy - 196, 33, 16, a * 1.47); D.wheel(p, x + 34, fy - 214, 24, 12, -a * 1.9);
    } },
    over: function (p) { var a = p.t * 0.3 + (p.o.bell && p.o.bell.a || 0) * 0.8, x = 90 - p.sx; D.wheel(p, x - 88, p.fy - 26, 21, 11, a * 2.3); D.wheel(p, x + 90, p.fy - 32, 24, 12, -a * 2.1); }
  };

  // ------------------------------------------------------------------ 2: the open top
  function sky(X, Y, v) {                                             // the hour before the sun: a sea of cloud, lit from below
    var y = HH - Y, s = st(X + v * 17, Y + v * 29), c = K.big(X * 0.7, Y * 2 + v * 2, 30) * 0.6 + K.big(X * 1.3 + 70, Y * 3.4 + v * 4, 13) * 0.3 + (s - 0.5) * 0.2; if (y < 74 + (K.big(X, 4, 26) - 0.5) * 34 + (K.big(X, 9, 7) - 0.5) * 10) { c += (74 - y) * 0.004; return c > 0.66 ? 6 : c > 0.34 ? 5 : 4; }
    c += 0.62 - y / 330; return c > 0.92 ? 5 : c > 0.76 ? 4 : c > 0.56 ? 3 : c > 0.36 ? 2 : 1;
  }
  function clouds(X, Y, v) { var y = 70 - Y, s = st(X + v * 17, Y + v * 29), t = 30 + (K.big(md(X, W), 14, 30) - 0.5) * 44 + (K.big(md(X, W), 19, 9) - 0.5) * 15; t = t * M.min(1, M.min(md(X, W), W - md(X, W)) / 30) + 24 * (1 - M.min(1, M.min(md(X, W), W - md(X, W)) / 30)); if (y > t) return -1; return t - y < 2 ? 6 : t - y < 9 && s > 0.3 ? 5 : s > 0.75 ? 5 : s < 0.16 ? 3 : 4; }
  function rail(X, Y, v) {                                            // the belfry: two pillars, the arch over them, a low wall. All else is air
    var a = M.abs(X - PER / 2), s = st(X + v * 7, Y + v * 3), f = fl(X + v * 13, Y), u = a - 82 + (Y < 40 ? (40 - Y) * (40 - Y) * 0.016 : 0); u += (f - 0.5) * 1.6; if (u > 0) return u < 1.8 ? (f > 0.1 ? 5 : 0) : md(Y, 19) < 1.3 || M.abs(md(X, 21) - (M.floor(Y / 19) & 1) * 9) < 0.8 ? 0 : s > 0.86 ? 3 : s > 0.6 ? 2 : 1; return -1;
  }
  var top = {
    keep: ['deck'], make: function () { return { sky: D.sheets(W, HH, sky), fort: D.sheets(300, 300, D.endless(0.9, [1, 2, 3, 6], 300, 300, { slabs: [[6, 74], [92, 108], [150, 172], [196, 280]] }), 'night/rose'), clouds: D.sheets(W, 70, clouds), near: D.sheets(PER, PER, rail) }; },
    paint: function (p) {
      var i, x, y, a, fy = p.fy; K.fill(p.g, p.m[1], 0, 0, 180, fy + 60); p.put(p.q.sky, 90 - W / 2, 0, 0.08); p.put(p.q.fort, -58, -2, 0.16); x = -M.round(md(p.t * 4 + p.sx * 0.3, W)); p.put(p.q.clouds, x, -14, 0); p.put(p.q.clouds, x + W, -14, 0);
      for (i = 0; i < 9; i++) { a = p.t * (0.5 + 0.12 * h(i, 1, 441)) + i * 2.1; x = 96 + M.cos(a) * (30 + 44 * h(i, 2, 441)) - p.sx * 0.3; y = fy - 176 + M.sin(a) * 15 - 40 * h(i, 3, 441); a = M.floor(p.t * 7 + i) & 1; K.fill(p.g, p.m[0], x - 3, y - (a ? 2 : 0), 3, 1); K.fill(p.g, p.m[0], x + 1, y - (a ? 2 : 0), 3, 1); K.fill(p.g, p.m[0], x - 1, y, 3, 1); }      // birds that the bell has frightened
    },
    over: function (p) { D.rain(p, 26, 1, -2.6, 0.22, 6, p.fy - 240); var x = -M.round(md(p.t * 11 + p.sx, W)); p.put(p.q.clouds, x, -92, 0); p.put(p.q.clouds, x + W, -92, 0); }
  };

  D.room('bell', {
    sheet: 'wall', none: ['near', 'low', 'shade', 'dusk', 'pale', 'town'], at: [1, 4], inks: [null, { back: 'patina/rose' }, { back: 'night/rose' }], sheets: ['night/rose'], grounds: [null, works, top],
    go: [null, { way: 'up', dark: false, stay: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('clank', 0.5, 1); R.Fort.H.sfx('door_burst', 1.2, 0.5); } }, { way: 'up', stay: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('big_bell', 0.8, 0.8); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
