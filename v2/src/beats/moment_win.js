// SHOW ME MY RIVAL 2.0 - the plain scene of a won stage in fight 7, for a form that has none of its own yet.
// One cut, drawn wider each stage: at first across him, at last across the whole place, whose two halves come apart.
//   R.Beats.moments.win({ size, blow, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var B = R.Beats; if (!B) return; B.moments = B.moments || {};
  B.moments.win = function (o) {
    var z = Math.max(0, Math.min(1, o.size || 0)), shots = [], gap = 4 + z * 46, far = 0.95 - z * 0.45;
    var YOU = { x: -46, y: 34, t: 70, af: [96, 100], ab: [-60, -30], b: 92, lf: [30, 0], lb: [-24, 0], c: -150, cl: 1.3 };
    var DOWN = { x: 44, y: 22, h: -20, t: 60, af: [-70, -84], ab: [-96, -80], b: null, lf: [22, 0], lb: [-14, 2] };
    function half(D, up) { var y = 40 - z * 20; D.poly(up ? [-900, y + gap, 900, y + gap + 260, 900, 1200, -900, 1200] : [-900, y - gap, 900, y - gap + 260, 900, -1200, -900, -1200], up ? 'paper' : 'mid'); }
    shots.push({ d: 0.09, cue: 'cut', cam: { x: 0, y: 40, z: 1.5 }, fx: { inv: true, shake: [4, 0] }, you: YOU, he: Object.assign({}, DOWN, { y: 34, h: 0, t: 104 }) });
    shots.push({ d: 0.5 + z * 0.3, cam: { x: 0, y: 40, z: 1.25 }, hide: { you: true, he: true }, back: function (D) { D.fill('ink'); D.poly([-300, -60, 300, 130, 300, 130 + 3 + z * 6, -300, -60 - 1], 'paper'); } });
    shots.push({ d: 0.9 + z * 0.5, cue: 'break', cam: { x: 0, y: 60 + z * 40, z: far }, you: YOU, he: DOWN, fx: { shake: [0, 3] }, back: function (D) { D.fill('ink'); half(D, true); half(D, false); D.floor('ink'); } });
    shots.push({ d: 0.8 + z * 0.8, cue: 'land', cam: { x: 30, y: 40, z: 1.7 - z * 0.5 }, you: Object.assign({}, YOU, { x: -150 }), he: DOWN });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
