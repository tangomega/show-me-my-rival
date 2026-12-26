// SHOW ME MY RIVAL 2.0 - the hand the Hunt is drawn in: that of the film of fight 1. Soot and bone, laid on with a dry brush; the only colours are his scarf, blood and
// fire. The bodies take the ink of src/art/grit7.js ('ash'), everything else (places, chases, beatings, endings) goes through the brush of the lens (look.brush).
(function (R) {
  'use strict';
  if (!R.Grit || !R.Lens7) return;
  var P = R.Pal.R7, B = R.HuntBrush = { on: true };
  // every tone there is, dark to light: soot, cold stone, bone; his red; your cloth
  var PAL = B.PAL = [P.night[0], P.steel[0], P.steel[1], P.stone[4], P.bone[3], P.bone[4], P.bone[5], P.cloth[0], P.cloth[1], P.cloth[2], P.cloth[3], P.cloth[4], P.cloth[5], P.wood[3], P.wood[4], P.wood[5], P.gold[4]];
  B.use = function (on) { B.on = on; R.Grit.use(on ? 'ash' : ''); };
  R.Lens7.hand = function (q) { if (!B.on) return; q.brush = 1; q.boil = q.flat === 1 ? 1 : 0; q.pal = PAL; if (q.flat !== 1) q.body = [1.25, 1.2, 1.1]; };
  B.use(true);
})(globalThis.RIVAL = globalThis.RIVAL || {});
