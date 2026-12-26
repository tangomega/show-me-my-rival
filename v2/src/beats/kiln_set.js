// SHOW ME MY RIVAL 2.0 - the Kiln as a detailed fight: who fights there and what the place answers. The moves: kiln_his.js (what the smith's hammer does)
// and kiln_yours.js (what your sword does, and the blows that meet).
(function (R) {
  'use strict';
  R.Classic.set('kiln', { arena: function () { return R.Grit ? R.Grit.arena(R.Art.kilnArena) : R.Art.kilnArena; }, who: 'smith', pwho: 'ash7', lamp: [1, 0.8, 0.55], tone: function () { var P = R.Pal.R7; return [P.steel[1], P.steel[0], P.night[0]]; }, near: 74, far: 92, walk: 'smithWalk', walkSpeed: 24 });
})(globalThis.RIVAL = globalThis.RIVAL || {});
