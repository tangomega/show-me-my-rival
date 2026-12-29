// SHOW ME MY RIVAL - the rules of the Scale and the Page on the screen (R.Rule7). Not a scene: _altar.js asks it. The numbers are altar.tilt and altar.ink; the rules are in src/game/altar.js.
//   on(a)                 whether one of the two holds now
//   law(a, d)             { text, c }: the one line of the Scale. The Page has a row of pictures in its place
//   row(g, y, ink, mini)  the Page: how many strokes each of the Rival's moves has
//   button(g, x, y, m, a) on a button: what the move weighs, or how many strokes you have left for it
(function (R) {
  'use strict';
  var W = { S: 2, G: 1, F: 0 }, COL = { S: 19, G: 28, F: 30, B: 16 };
  function box(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  function tilts(a) { return typeof a.tilt === 'number'; }
  function on(a) { return tilts(a) || !!a.ink; }
  function law(a, d) {
    if (!tilts(a)) return null; var n = Math.abs(a.tilt), me = a.tilt < 0, T = R.Weigh7.TUNE, dmg = (me ? T.FALL_P + (a.fierce ? T.HARD : 0) : T.FALL_R) + Math.min(T.DEEPEST, T.DEEP * (a.falls | 0)); if (me && d && d.p.hp <= dmg) dmg = 0;      // the next fall. Yours never takes the last health: then it is not said what it takes
    return n === 0 ? { text: 'LEVEL. THE HEAVIER MOVE SINKS', c: 10 } : { text: (me ? 'YOU HANG ' : 'IT HANGS ') + n + ' LOW. AT 3 ' + (me ? 'YOU FALL' : 'IT FALLS') + (dmg ? ': -' + dmg : ''), c: me ? 19 : 21 };
  }
  // a stroke of the pencil, five high, never quite upright; one that is rubbed out is a grey dot
  function strokes(g, x, y, n, c) { for (var i = 0; i < 3; i++) { if (i < n) { box(g, c, x + i * 3, y + 3, 1, 3); box(g, c, x + i * 3 + 1, y, 1, 3); } else box(g, 5, x + i * 3, y + 5, 1, 1); } }
  // ink: what the picture has shown (st.opts.ink), not what the rules already know
  function row(g, y, ink, mini) {
    if (!ink) return y; var i, m, x; box(g, 1, 0, y, 180, 10); R.Font.draw(g, 'ITS HITS', 4, y + 1, 9);
    for (i = 0; i < 3; i++) { m = 'SGF'.charAt(i); x = 60 + i * 40; R.Art.sprite(g, mini[m], x, y + 1); strokes(g, x + 12, y + 2, ink.r[m], ink.r[m] === 3 ? 23 : COL[m]); }
    return y + 10;
  }
  // in the left corner: the right one says what the move beats
  function button(g, x, y, m, a) {
    var i, n; if (a.ink) { box(g, 1, x + 2, y + 3, 11, 9); strokes(g, x + 4, y + 4, a.ink.p[m], a.ink.p[m] === 3 ? 23 : 10); return; }
    if (tilts(a)) { n = W[m]; if (!n) return; box(g, 1, x + 2, y + 3, n * 6 + 1, 8); for (i = 0; i < n; i++) { box(g, 21, x + 3 + i * 6, y + 6, 5, 4); box(g, 21, x + 5 + i * 6, y + 4, 1, 2); } }      // a weight with a ring on it
  }
  R.Rule7 = { on: on, law: law, row: row, button: button };
})(globalThis.RIVAL = globalThis.RIVAL || {});
