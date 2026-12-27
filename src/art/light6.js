// SHOW ME MY RIVAL - how the nine rooms of fights 1 to 6 are lit. R.Art.LIGHT6[id](q, t, cx, fy, o, st) fills q = R.Lens7.look
// for this frame, as R.Art.LOOK7 does for the seventh fight (src/art/look7.js): cx = world x at the left edge of the picture,
// fy = the floor's row, o = the room's live options. Every room has one lamp you can see, a dark that is a colour, one accent.
(function (R) {
  'use strict';
  var LIGHT = {}, sin = Math.sin;
  function lamp(x, y, r, i, c, rim) { if (x > -r && x < 180 + r) R.Lens7.light(x, y, r, i, c, rim); }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }
  function mix(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  var CANDLE = [1, 0.62, 0.26];

  function plain(q, t, cx, fy) {
    q.amb = [0.62, 0.62, 0.74]; q.body = [0.66, 0.66, 0.78]; q.sky = [0.14, 0.18, 0.28];
    lamp(90, fy - 60, 110, 0.6 * flick(t, 1), CANDLE, true); q.fog = 0.35; q.bloom = 0.8;
  }
  ['nave', 'vespers', 'leak', 'draught', 'wake', 'moon', 'kiln', 'feast', 'stage'].forEach(function (id) { LIGHT[id] = plain; });

  // Paints a room ahead of time, one short step now and then with twice as long a rest after it. Called every frame by the
  // scenes before a fight (title, relic, fire). -> true when the room stands. What is left, prime() paints when the fight opens.
  var rest = 0;
  function idle(id) {
    var A = R.Art.ROOMS && R.Art.ROOMS[id], t, done;
    if (!A || !A.warm || typeof document === 'undefined' || typeof performance === 'undefined') return true;
    t = performance.now(); if (t < rest) return false;
    done = A.warm(0); rest = performance.now(); rest += (rest - t) * 2;
    return done;
  }

  R.Art = R.Art || {};
  R.Art.LIGHT6 = LIGHT; R.Art.room6idle = idle; R.Art.light6 = { lamp: lamp, flick: flick, mix: mix };
})(globalThis.RIVAL = globalThis.RIVAL || {});
