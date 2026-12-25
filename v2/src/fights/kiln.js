// SHOW ME MY RIVAL 2.0 - fight 3, the Kiln. The fire is the only light: two black shapes before an orange wall,
// their shadows huge on it, hundreds of blades hanging above and one great hammer on a chain.
(function (R) {
  'use strict';
  var BL = []; (function () { var s = 7; for (var i = 0; i < 26; i++) { s = (s * 73 + 11) % 997; BL.push([4 + i * 7 + (s % 3), 8 + (s % 34), s % 5 === 0 ? 2 : 1]); } })();
  R.Fights.add({
    id: 'kiln', name: 'THE KILN', sentence: 'kiln', row: 3, hpR: 30, sloppy: 0.55, depth: 3, music: 'kiln', fallbackMusic: 'boss',
    look: 'kiln',
    place: {
      bg: [24, 15, 1], accent: 21, floor: 0.82, shadows: true,
      you: { body: 2, inner: 14, blade: 23, dark: 1 },
      he: { body: 1, inner: 16, blade: 23, mask: 10, scarf: 18, dark: 1, spent: 13 },
      back: function (g, x, y, W, H, t) {
        var D = R.D, fy = y + Math.round(H * 0.82), fl = Math.floor(t * 6) % 3;
        // the mouth of the fire, low and wide, the only light
        D.poly(g, [x + 40, fy, x + 52, fy - 46, x + 90, fy - 58 - fl, x + 128, fy - 46, x + 140, fy], 20);
        D.poly(g, [x + 56, fy, x + 64, fy - 30, x + 90, fy - 40 - fl * 2, x + 116, fy - 30, x + 124, fy], 21);
        D.poly(g, [x + 74, fy, x + 80, fy - 14 - fl, x + 90, fy - 22, x + 100, fy - 14 + fl, x + 106, fy], 22);
      },
      front: function (g, x, y, W, H, t) {
        var D = R.D, i, sw = Math.round(Math.sin(t * 0.7) * 2);
        for (i = 0; i < BL.length; i++) D.rect(g, x + BL[i][0], y, BL[i][2], BL[i][1], 15);       // the hanging blades
        D.line(g, x + 90, y, x + 90 + sw, y + 30, 15, 1);                                         // the chain
        D.rect(g, x + 78 + sw, y + 30, 24, 11, 15); D.rect(g, x + 88 + sw, y + 41, 4, 16, 15);    // the great hammer
      }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
