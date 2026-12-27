// SHOW ME MY RIVAL - how the seven places of the seventh fight are lit (ART7.md). R.Art.look7(act, q, t, cx, fy, o, st) fills
// q = R.Lens7.look for this frame; cx = world x at the left edge of the picture, fy = the floor's row. Lamps are given in
// picture units: a thing painted at world x with parallax p stands at x - cx * p.
(function (R) {
  'use strict';
  var LOOK = {}, sin = Math.sin;
  function lamp(x, y, r, i, c, rim) { R.Lens7.light(x, y, r, i, c, rim); }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }

  LOOK[1] = function (q, t, cx, fy) {          // moonlight through the rose, candles underneath
    var a = 90 - cx * 0.35, c = 90 - cx * 0.6;
    q.amb = [0.42, 0.44, 0.6]; q.body = [0.5, 0.5, 0.64]; q.sky = [0.12, 0.2, 0.3];
    q.ray = { x: a, y: fy - 122, s: 1.1, col: [0.55, 0.8, 1], len: 0.85 };
    lamp(c - 26, fy - 34, 78, 1.0 * flick(t, 1), [1, 0.62, 0.26], true); lamp(c + 28, fy - 34, 78, 1.0 * flick(t, 4), [1, 0.62, 0.26], true);
    lamp(a, fy - 110, 120, 0.8, [0.45, 0.7, 1]);
    q.fog = 0.5; q.fogC = [0.24, 0.27, 0.4]; q.fogH = 34; q.lift = [0.012, 0.008, 0.03]; q.sat = 1.12; q.bloom = 1;
  };
  LOOK[2] = function (q, t, cx, fy, o) {       // storm: a cold sky, a burning hole in the roof, the bolt
    var f = o.flash || 0;
    q.amb = [0.5 + f, 0.55 + f, 0.74 + f * 1.1]; q.body = [0.5, 0.55, 0.72]; q.sky = [0.35 + f, 0.45 + f, 0.7 + f];
    lamp(90 - cx, fy + 14, 90, 0.9 * flick(t, 2), [1, 0.5, 0.18], true);
    if (f > 0.05) lamp(70, fy - 150, 260, 1.6 * f, [0.7, 0.8, 1], true);
    q.fog = 0.75; q.fogC = [0.3, 0.36, 0.5]; q.fogV = 26; q.fogH = 60; q.lift = [0.004, 0.012, 0.034]; q.con = 1.12;
  };
  LOOK[3] = function (q, t, cx, fy) {
    q.amb = [0.72, 0.68, 0.66]; q.body = [0.6, 0.56, 0.56]; q.sky = [0.5, 0.42, 0.3]; lamp(90 - cx * 0.6, fy - 60, 130, 0.6, [1, 0.75, 0.4], true); q.sat = 0.86; q.fog = 0.4; q.fogC = [0.2, 0.17, 0.16];
  };
  LOOK[4] = function (q, t, cx, fy) {          // one moon, behind everything
    var x = 90 - cx * 0.1;
    q.amb = [0.8, 0.86, 1]; q.body = [0.3, 0.34, 0.46]; q.sky = [0.3, 0.42, 0.55]; lamp(x, fy - 48, 120, 1.15, [0.75, 0.9, 1], true);
    q.ray = { x: x, y: fy - 48, s: 0.8, col: [0.7, 0.85, 1], len: 0.6 }; q.fog = 0.7; q.fogC = [0.32, 0.42, 0.52]; q.fogH = 26; q.lift = [0.0, 0.012, 0.024]; q.knee = 0.7;
  };
  LOOK[5] = function (q, t, cx, fy, o) {
    q.amb = [0.52, 0.48, 0.52]; q.body = [0.5, 0.46, 0.52]; q.sky = [0.1, 0.14, 0.2]; lamp(90, fy + 26, 130, 1.25 * flick(t, 3), [1, 0.36, 0.14], true); lamp(90, fy - 70, 90, 0.5 + (o.flash || 0), [1, 0.7, 0.35], true);
    q.haze = 0.5; q.hazeY = fy - 30; q.fog = 0.45; q.fogC = [0.34, 0.16, 0.12]; q.lift = [0.02, 0.004, 0.012];
  };
  LOOK[6] = function (q, t, cx, fy) {
    var k; q.amb = [0.6, 0.56, 0.6]; q.body = [0.52, 0.48, 0.55]; for (k = 0; k < 3; k++) lamp(30 + k * 60, fy + 12, 74, 0.8 * flick(t, k * 2), [1, 0.72, 0.36], k !== 1);
    q.ray = { x: 90, y: fy - 150, s: 0.5, col: [1, 0.85, 0.6], len: 0.8 }; q.sat = 1.15; q.vig = 0.75;
  };
  LOOK[7] = function (q, t, cx, fy) {
    q.amb = [0.62, 0.72, 0.8]; q.body = [0.5, 0.58, 0.66]; q.sky = [0.2, 0.4, 0.45]; lamp(90 - cx * 0.2, fy - 50, 110, 0.9, [0.55, 0.95, 1], true); lamp(20, fy - 60, 60, 0.6 * flick(t, 1), [0.6, 1, 0.35], true); q.fog = 0.5; q.fogC = [0.16, 0.3, 0.34]; q.chroma = 0.5;
  };
  R.Art = R.Art || {};
  R.Art.LOOK7 = LOOK;
  R.Art.look7 = function (act, q, t, cx, fy, o, st) { (LOOK[act] || LOOK[1])(q, t, cx, fy, o, st); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
