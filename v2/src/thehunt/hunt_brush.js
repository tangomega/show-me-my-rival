// SHOW ME MY RIVAL 2.0 - the hand the Hunt is drawn in: that of the film of fight 1. Soot and bone, laid on with a dry brush; the strongest colours are his scarf, blood and
// fire; the places are printed with inks of their own (TINT), sky and ground apart, and so are the big pictures: by the page that lies behind them (PAGE, R.HuntSheets).
// The bodies take the ink of src/art/grit7.js ('ash'), everything else (places, chases, beatings, endings) goes through the brush of the lens (look.brush).
(function (R) {
  'use strict';
  if (!R.Grit || !R.Lens7) return;
  var P = R.Pal.R7, B = R.HuntBrush = { on: true };
  // every tone there is, dark to light: soot, cold stone, bone; his red; your cloth
  var PAL = B.PAL = [P.night[0], P.steel[0], P.steel[1], P.stone[4], P.bone[3], P.bone[4], P.bone[5], P.cloth[0], P.cloth[1], P.cloth[2], P.cloth[3], P.cloth[4], P.cloth[5], P.wood[3], P.wood[4], P.wood[5], P.gold[4]];
  // [sky, ground], inks of src/art/place7_grit_color.js. Out of the pale road into the night of the city, through a dusk, the dark, and round again
  var TINT = { road: ['petrol/butter', 'clay/sand'], city: ['deep/ice', 'night/butter'], hands: ['night/rose', 'clay/rose'], dark: ['cold', 'cold'], turn: ['night/ice', 'moss'] };
  var PAGE = { day: 'deep/ice', noon: 'rust/butter', high: 'petrol/ice', low: 'night/rose', dusk: 'night/rose', pit: 'drowned/ice', space: 'night/ice' }, MADE = {}, WANT = Object.keys(TINT).map(function (n) { return TINT[n]; }).concat(Object.keys(PAGE).map(function (n) { return [PAGE[n], PAGE[n]]; }));
  function tint(a, b, y) { var k = a + '|' + b, t = MADE[k] || (MADE[k] = { key: k, a: R.Grit.ink(a), b: R.Grit.ink(b), y: 0 }); t.y = y; return t; }
  function inks(q) {
    var S = R.HuntSheets, n = R.HuntPlace && R.HuntPlace.id, t = TINT[n]; if (!R.Grit.ink) return null; n = S && S.shown; if (S) S.shown = null;
    if (n && PAGE[n]) return tint(PAGE[n], PAGE[n], 0); return t ? tint(t[0], t[1], q.fogY - 14) : null;
  }
  // the colour tables of all of them are made ahead, a millisecond a picture, so that no blow has to wait for one
  function ahead() { if (WANT.length && R.Grit.ink && R.Lens7.prime(PAL, 1, tint(WANT[0][0], WANT[0][1], 0))) WANT.shift(); }
  B.use = function (on) { B.on = on; R.Grit.use(on ? 'ash' : ''); };
  R.Lens7.hand = function (q) { if (!B.on) return; q.brush = 1; q.boil = q.flat === 1 ? 1 : 0; ahead(); q.pal = PAL; q.tint = inks(q); if (q.flat !== 1) q.body = [1.25, 1.2, 1.1]; };
  B.use(true);
})(globalThis.RIVAL = globalThis.RIVAL || {});
