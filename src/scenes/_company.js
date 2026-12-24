// SHOW ME MY RIVAL - who keeps you company at the fire (R.SceneCompany, KARMA.md). Not a scene: bonfire.js draws it. Every ending
// leaves something there. One you let live sits down behind you with a lantern, a sword you did not stop with stands in the
// ground, and for every lie a small face hangs in the dark and looks at you. From the fourth of a kind on it is the Rival's
// own place that changes: ruthless, nobody sits there; deceitful, it sits there as you.
(function (R) {
  'use strict';

  var GUEST = ['..aa..', '.aaaa.', '.abba.', '.aaaa.', 'aaaaaa', 'aaaaaa', 'aaaaaaa'], SWORD = ['.s.', '.s.', 'sss', '.w.', '.w.', '.w.', '.w.', '.w.', '.d.'], FACE = ['.www.', 'wwwww', 'wkwkw', 'wwwww', 'wrrrw', '.www.'];
  var INK = { a: 13, b: 1, s: 14, w: 9, d: 7, k: 1, r: 18 }, PALE = { w: 11, k: 1, r: 17 };
  var AT = { G: [[20, 3], [9, 0], [28, -4], [15, -7], [3, -9], [23, -13]], S: [[164, 2], [173, -1], [157, -4], [168, -7], [177, -10], [161, -12]], F: [[70, -92], [112, -104], [90, -122], [132, -84], [50, -112], [152, -108]] };

  function put(g, l, x, y, ink) { var i, j, c; for (i = 0; i < l.length; i++) for (j = 0; j < l[i].length; j++) { c = l[i].charAt(j); if (c !== '.') { g.fillStyle = R.Pal.hex[ink[c]]; g.fillRect(x + j, y + i, 1, 1); } } }

  // blows: the endings so far. floor: the ground line of the fire.
  function draw(g, blows, floor, clock) {
    var n = { S: 0, G: 0, F: 0 }, i, b, p, on, y;
    for (i = 0; i < blows.length; i++) {
      b = blows[i]; if (n[b] === undefined) continue;
      p = AT[b][n[b]++]; if (!p) continue; y = floor + p[1];
      if (b === 'G') {
        put(g, GUEST, p[0] - 3, y - 7, INK); on = Math.floor(clock * 3 + i * 1.7) % 7 !== 0;      // a lantern each
        g.fillStyle = R.Pal.hex[on ? 21 : 20]; g.fillRect(p[0] + 4, y - 3, 2, 2); g.fillStyle = R.Pal.hex[24]; g.fillRect(p[0] + 4, y - 1, 2, 1); if (on) { g.fillStyle = R.Pal.hex[22]; g.fillRect(p[0] + 4, y - 3, 1, 1); }
      } else if (b === 'S') put(g, SWORD, p[0] - 1, y - 9, INK);
      else if (Math.floor(clock * 0.7 + i * 2.3) % 6) put(g, FACE, p[0] - 2, Math.max(2, y), PALE);      // looks away now and then
    }
  }
  // What the Rival's own place is at this fire: null as always, 'gone', 'you' or 'still' (the last fire: it does not stand up).
  function seat(scars, n) {
    var l = R.Karma.lean(scars);
    if (!l.k || l.n < 4) return null;
    return l.k === 'S' ? 'gone' : l.k === 'F' ? 'you' : n === 6 ? 'still' : null;
  }

  R.SceneCompany = { draw: draw, seat: seat };
})(globalThis.RIVAL = globalThis.RIVAL || {});
