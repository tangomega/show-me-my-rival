// SHOW ME MY RIVAL 2.0 - the Kiln's one sentence (pure): "Here a blow you keep gets heavier twice as fast."
// Every blow is an iron in the fire. It is the shared rule with the ramp doubled, for both fighters: 1, 3, 5, 7, 9, then 14.
(function (R) {
  'use strict';
  R.Rule.sentence('kiln', {
    text: 'HERE A BLOW YOU KEEP GETS HEAVIER TWICE AS FAST',
    setup: function (F) { F.cfg.ramp = F.cfg.ramp * 2; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
