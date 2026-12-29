// SHOW ME MY RIVAL 2.0 - the plain scene of a won stage in fight 7, for a form that has none of its own yet.
// What your blow did to him it goes on to do to the picture he stands in, further each stage.
//   Strike: the cut does not stop at him, and the upper half of the picture slides off along it.
//   Guard:  he breaks on you, and the ground he stands on is driven down like a stake, with him on it.
//   Feint:  he goes through the place where you were, and leaves a hole in the picture in his own shape.
//   R.Beats.moments.win({ size, blow, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return; B.moments = B.moments || {};
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function C(x, y, z) { return { x: x, y: y, z: z }; }
  var OFF = { x: 0, y: 9000 };
  var REST = { x: -52, f: 1, y: 43, t: 86, tw: 0.3, h: -14, af: [-84, -70], ab: [-100, -84], b: -58, lf: [13, 0], lb: [-13, 0], c: -106, cl: 0.9 };
  var DOWN = { x: 46, f: -1, y: 22, t: 58, tw: 0.3, h: -24, af: [-70, -84], ab: [-100, -84], b: null, lf: [22, 0], lb: [-18, 0], c: -100, cl: 0.8 };

  B.moments.win = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), K = o.blow === 'G' ? 'G' : o.blow === 'F' ? 'F' : 'S', shots = [], far = 0.92 - z * 0.44, slow = 1 + z * 0.35;
    function S(d, s) { s.d = d; s.hide = { you: !s.you, he: !s.he }; s.you = s.you || OFF; s.he = s.he || OFF; shots.push(s); }
    function bare(D) { D.fill('paper'); D.floor('ink'); }

    if (K === 'S') {
      var cut = { x: -40, f: 1, y: 30, t: 48, tw: 0.6, h: 20, af: [14, 20], ab: [-140, -120], b: 18, lf: [30, 0], lb: [-26, 0], c: 170, cl: 1.4 }, a = 24 * DEG, c = M.cos(a), n = M.sin(a), gap = 12 + z * 34, sl = 26 + z * 90;
      var struck = P(DOWN, { x: 42, y: 36, t: 112, h: 16, af: [130, 160], ab: [40, 70], c: 20, cl: 1.3 });
      // a point of the cut: u along it, v above it
      var q = function (u, v) { return [4 + u * c - v * n, 60 + z * 62 + u * n + v * c]; };
      var side = function (D, up, g, col) { var v = up ? 1 : -1, e = q(-1400, v * g), f = q(1400, v * g), h = q(1400, v * 1800), t = q(-1400, v * 1800); D.poly([e[0], e[1], f[0], f[1], h[0], h[1], t[0], t[1]], col); };
      S(0.09, { you: P(cut, { sw: 150 }), he: struck, front: 'you', cam: C(6, 48, 1.25), cue: 'cut', fx: { inv: 1, shake: [4, -2], hit: [26, 54, 18, 24, 'cut'] }, back: bare });
      S(0.42 * slow, { cam: C(0, 40, 1), cue: 'hush', back: function (D) { D.fill('ink'); D.poly([-200, -44, 200, 134, 200, 137 + z * 5, -200, -44], 'blade'); } });
      // the picture comes apart along it. A disc stood behind them: its two halves show how far the upper picture has slid
      var apart = function (k, dg, ds) { return function (D) {
        var g = gap * k / 2 + (dg || 0), g1 = gap * k / 2, m = sl * k + (ds || 0), i, p, up = [], dn = [], r = 46 + z * 40;
        for (i = 0; i <= 14; i++) { p = q(m + 14 + r * M.cos(i * M.PI / 14), g + r * M.sin(i * M.PI / 14)); up.push(p[0], p[1]); p = q(14 + r * M.cos(i * M.PI / 14), -g1 - r * M.sin(i * M.PI / 14)); dn.push(p[0], p[1]); }
        D.fill('blade'); side(D, true, g, 'mid'); D.poly(up, 'paper'); side(D, false, g1, 'paper'); D.poly(dn, 'mid'); D.floor('ink');
      }; };
      S(0.1, { you: cut, he: P(DOWN, { y: 28, t: 80 }), cam: C(4, 56, 1.12), cue: 'break', fx: { shake: [-3, 3] }, back: apart(0.35) });
      if (z > 0.4) S(0.4 * slow, { he: DOWN, cam: C(38, 62, 1.5), back: apart(0.6) });
      S(0.6 * slow, { you: cut, he: DOWN, cam: C(4, 52 + z * 50, far), cue: 'hush', back: apart(1) });
      S((0.8 + z * 0.3) * slow, { you: P(REST, { x: -40 - z * 30 }), he: DOWN, cam: C(2, 70 + z * 40, far * 0.82), cue: 'land', back: apart(1, 14 + z * 70, 14 + z * 60) });
    } else if (K === 'G') {
      var hold = { x: -30, f: 1, y: 34, t: 78, tw: 0.3, h: 4, af: [14, 40], ab: 'grip', b: 100, lf: [22, 0], lb: [-24, 0], c: 168, cl: 1.1 }, dp = 60 + z * 230, w = 62;
      // his ground, driven down: a shaft of paper as wide as he is, he at its foot
      var stake = function (k, low) { return function (D) { D.fill('paper'); D.floor('ink'); D.box(12, -dp * k, w, dp * k + 1, 'paper'); D.box(12 + w - 7, -dp * k, 7, dp * k + 1, 'mid'); if (low) for (var i = 0; i < 4; i++) D.box(20 + i * 12, -dp * k + 84 + i * 17 % 30, 3, 34 + z * 60, 'mid'); D.poly([10, 0, 0, 0, 4, 12, 11, 7], 'ink'); D.poly([12 + w, 0, 12 + w + 16, 0, 12 + w + 9, 9 + z * 9], 'ink'); }; };
      var sunk = function (k, t, h) { return { x: 42, f: -1, y: -dp * k + 45, t: t, tw: 0.2, h: h, af: [-70, -84], ab: [-100, -90], b: null, lf: [12, -45, 1], lb: [-12, -45, 1], c: k < 1 ? 80 : -96, cl: k < 1 ? 1.3 : 0.8 }; };
      S(0.09, { you: hold, he: P(DOWN, { x: 34, y: 38, t: 74, af: [150, 176], ab: [120, 150], b: 178, c: 10, cl: 1.3 }), front: 'you', cam: C(2, 48, 1.25), cue: 'ring', fx: { inv: 1, shake: [-4, 0], hit: [-4, 58, 19, 0, 'block'] }, back: bare });
      S(0.42 * slow, { you: hold, he: P(DOWN, { x: 44, y: 42, t: 88, h: 6, af: [-80, -90], lf: [12, 0], lb: [-12, 0] }), cam: C(4, 44, 1.02), cue: 'hush', back: function (D) { bare(D); D.box(11, -400, 2, 401, 'paper'); D.box(12 + w, -400, 2, 401, 'paper'); } });
      S(0.1, { you: hold, he: sunk(0.45, 96, 20), cam: C(16, 30 - z * 40, 0.98 - z * 0.3), cue: 'break', fx: { shake: [0, 5] }, back: stake(0.45, true) });
      if (z > 0.4) S(0.5 * slow, { he: sunk(1, 94, 52), cam: C(42, 54 - dp, 1.7), cue: 'land', fx: { shake: [0, 3] }, back: function (D) { D.fill('ink'); D.box(12, -dp, w, 900, 'paper'); D.box(12 + w - 7, -dp, 7, 900, 'mid'); D.poly([12, 900, 12, -dp + 104, 12 + w, -dp + 130, 12 + w, 900], 'mid'); } });
      S((1.35 + z * 0.15) * slow, { you: P(REST, { x: -30 }), he: sunk(1, 92, 40), cam: C(14, 34 - dp * 0.5, M.min(0.95, 250 / (dp + 120))), cue: z > 0.4 ? null : 'land', back: stake(1) });
    } else {
      var gone = { x: -58, f: 1, y: 38, t: 114, tw: 0.4, h: -16, af: [-96, -110], ab: [-120, -100], b: -136, lf: [14, 0], lb: [-20, 0], c: 40, cl: 1.2 }, turn = P(REST, { x: 40, f: -1 });
      var lunge = { x: 14, f: -1, y: 32, t: 24, tw: 0.4, h: 22, af: [0, 4], ab: [-160, -176], b: 2, lf: [36, 0], lb: [-34, 0], c: 170, cl: 1.4 };
      // the hole he leaves: his own outline in the skin of the picture, k times as large, and nothing behind it
      var hx = -44 - z * 50, sh = B.body(P(lunge, { b: null, c: 176, x: 0 }), 'rival');
      var torn = function (k, y) { return function (D) { var i, j, p; D.fill('mid'); D.floor('ink'); for (i = 0; i < sh.length; i++) { for (p = [], j = 0; j < sh[i].p.length; j += 2) p.push(hx + sh[i].p[j] * k, y + (sh[i].p[j + 1] - 34) * k); D.poly(p, 'blade'); } }; };
      var k1 = 1.35 + z * 1.6, fall = function (s, t) { return P(DOWN, { x: hx, y: (40 + z * 40) / s, s: s, r: t, t: 70, af: [50, 30], ab: [120, 150], lf: [18, -34, 1], lb: [-16, -38, 1], c: 90, cl: 1.3 }); };
      S(0.09, { you: gone, he: lunge, front: 'you', cam: C(-18, 46, 1.2), cue: 'cut', fx: { inv: 1, shake: [-4, 0] }, back: bare });
      S(0.42 * slow, { you: P(gone, { x: 40, t: 96, b: -120, c: 150 }), he: P(lunge, { x: -22 }), cam: C(4, 46, 0.94), cue: 'hush', back: bare });
      S(0.1, { you: P(turn, { x: 58 }), he: P(fall(0.8, 20), { y: 48 }), cam: C(-4 - z * 14, 48 + z * 12, 0.9 - z * 0.16), cue: 'break', fx: { shake: [-5, 0] }, back: torn(1.2, 48) });
      if (z > 0.4) S(0.4 * slow, { he: fall(0.55, 150), cam: C(hx, 76, 1.15), back: torn(k1, 40 + z * 50) });
      S((1.35 + z * 0.15) * slow, { you: P(turn, { x: 56 + z * 40, f: 1 }), he: fall(0.34, 200), cam: C(2, 56 + z * 44, far * 0.98), cue: 'land', back: torn(k1, 40 + z * 50) });
    }
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
