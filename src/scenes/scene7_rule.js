// SHOW ME MY RIVAL - the rules of the Scale and the Page on the screen (R.Rule7). Not a scene: _altar.js asks it. The numbers are altar.tilt and altar.ink; the rules are in src/game/altar.js.
//   on(a)                 whether one of the two holds now
//   law(a)                { text, c }: the one line of the Scale. The Page has a row of pictures in its place
//   row(g, y, a, mini)    the Page: how many strokes each of the Rival's moves has
//   button(g, x, y, m, a) on a button: what the move weighs, or how many strokes you have left for it
(function (R) {
  'use strict';
  var W = { S: 2, G: 1, F: 0 }, COL = { S: 19, G: 28, F: 30, B: 16 };
  function box(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  function tilts(a) { return typeof a.tilt === 'number'; }
  function on(a) { return tilts(a) || !!a.ink; }
  function law(a) {
    if (!tilts(a)) return null; var n = Math.abs(a.tilt), me = a.tilt < 0;
    return n === 0 ? { text: 'LEVEL. THE HEAVIER MOVE SINKS', c: 10 } : { text: (me ? 'YOU HANG ' : 'IT HANGS ') + n + ' LOW. ' + (n === 2 ? 'ONE MORE: ' + (me ? 'YOU FALL' : 'IT FALLS') : 'AT 3 ' + (me ? 'YOU FALL' : 'IT FALLS')), c: me ? 19 : 21 };
  }
  // a stroke of the pencil, five high, never quite upright; one that is rubbed out is a grey dot
  function strokes(g, x, y, n, c) { for (var i = 0; i < 3; i++) { if (i < n) { box(g, c, x + i * 3, y + 3, 1, 3); box(g, c, x + i * 3 + 1, y, 1, 3); } else box(g, 5, x + i * 3, y + 5, 1, 1); } }
  function row(g, y, a, mini) {
    if (!a.ink) return y; var i, m, x; box(g, 1, 0, y, 180, 10); R.Font.draw(g, 'ITS HITS', 4, y + 1, 9);
    for (i = 0; i < 3; i++) { m = 'SGF'.charAt(i); x = 60 + i * 40; R.Art.sprite(g, mini[m], x, y + 1); strokes(g, x + 12, y + 2, a.ink.r[m], a.ink.r[m] === 3 ? 23 : COL[m]); }
    return y + 10;
  }
  function button(g, x, y, m, a) {
    var i, n; if (a.ink) { box(g, 1, x + 43, y + 3, 11, 9); strokes(g, x + 45, y + 4, a.ink.p[m], a.ink.p[m] === 3 ? 23 : 10); return; }
    if (tilts(a)) { n = W[m]; if (!n) return; box(g, 1, x + 53 - n * 6, y + 3, n * 6 + 1, 8); for (i = 0; i < n; i++) { box(g, 21, x + 48 - i * 6, y + 6, 5, 4); box(g, 21, x + 50 - i * 6, y + 4, 1, 2); } }      // a weight with a ring on it
  }
  R.Rule7 = { on: on, law: law, row: row, button: button };
})(globalThis.RIVAL = globalThis.RIVAL || {});
