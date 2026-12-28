// SHOW ME MY RIVAL 2.0 - prototype "Know him": his body while he begins a blow. Only poses, for the body that is there (r1).
//   clip 'rk_' + S|G|F + the signs in it, each 'l' look, 'f' foot, 'h' hand, in this order: rk_S, rk_Gl, rk_Ffh ...      'rk_notice': he touches his mask, he has understood something
// What he begins: S the blade over his head, G low and wide behind an upright blade, F his back to you, the blade hidden. What gives a lie away lies on top of it and is the same in all three.
(function (R) {
  'use strict';
  var G = R.Rig7, V = G.POSE.rival, P = G.POSE.player;
  var BASE = {
    S: { h: [-2.4, 14.6], n: [-3.4, 26.2], b: 1.3, f: [8.6, 0], g: [-7.6, 0], a: [-5, 38.4], s: 163, o: [3.4, 16.6], oe: -1, r: 5 },
    G: { h: [0, 10.4], n: [1.4, 20.6], b: -0.6, f: [10.6, 0], g: [-10.6, 0], a: [10, 13.6], s: 90, o: [7, 12.6], oe: -1, of: 1, r: -4 },
    F: { h: [-3, 12.2], n: [-6, 21.8], b: 0.6, f: [10.6, 0], g: [-7, 0], a: [-8.6, 13.8], s: 213, l: 9, y: 142, t: -126, sb: 1, r: -3, o: [-3, 14] }
  };
  var ON = {
    l: { S: { r: -34, t: 84, q: [1.6, -1] }, G: { r: -36, t: 84, q: [1.6, -1] }, F: { r: -34, t: -40, q: [1, -1] } },             // he cannot look at you: the white of the mask goes
    f: { S: { f: [13, 9.6], k: [1, 1], h: [-3.6, 15.4] }, G: { f: [15.6, 9], h: [-2, 11.4] }, F: { f: [15.4, 9.4], h: [-4, 13] } },             // the front foot leaves the floor
    h: { S: { o: [14.6, 21], oe: -1, of: 1, fg: 1 }, G: { o: [-14.6, 25], oe: 1, of: 1, fg: 1 }, F: { o: [14.6, 23], oe: 1, of: 1, fg: 1 } }      // the free hand opens towards you
  };
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function breath(p, u) { return mix(p, { n: [p.n[0], p.n[1] + u], h: [p.h[0], p.h[1] + u * 0.4] }); }
  function clip(name, dur, o, poses) { o.quiet = true; G.clip(name, dur, o); V[name] = poses; P[name] = P.stand.slice(0, 1); }
  ['S', 'G', 'F'].forEach(function (k) {
    for (var m = 0; m < 8; m++) { var n = (m & 1 ? 'l' : '') + (m & 2 ? 'f' : '') + (m & 4 ? 'h' : ''), p = BASE[k], i; for (i = 0; i < n.length; i++) p = mix(p, ON[n[i]][k]); clip('rk_' + k + n, [170, 260, 260], { loop: true, loopFrom: 1, fast: 0.16 }, [p, breath(p, 0.5), breath(p, -0.2)]); }
  });
  clip('rk_notice', [220, 500, 260], { loop: false, fast: 0.12 }, [
    { h: [-1, 16], n: [-1.2, 27.8], b: 0.3, f: [5.4, 0], g: [-3.4, 0], a: [8, 16], s: -70, o: [6, 29], of: 1, r: 4 },
    { h: [-1, 16], n: [-1.6, 28], b: 0.5, f: [5.4, 0], g: [-3.4, 0], a: [8, 16], s: -70, o: [4.6, 32], of: 1, fg: 1, r: 12 },
    { h: [-1, 16], n: [-1.4, 27.8], b: 0.3, f: [5.4, 0], g: [-3.4, 0], a: [8, 18], s: -80, o: [6, 24], of: 1, r: 2 }]);
  // how each manner stands before he moves. Poses only: hungry leans in, crooked hides the blade behind him, relentless carries it on his shoulder, proud holds it out at your throat
  var WAY = {
    hungry: { h: [1.6, 13], n: [6.6, 22.4], b: 1.6, f: [9.6, 0], g: [-9, 0], a: [13, 13], s: 6, o: [12, 9], oe: -1, of: 1, r: -8 },
    crooked: { h: [-1.6, 15], n: [-2.4, 26], b: -0.8, f: [6, 0], g: [-6.4, 0], a: [-9, 14], s: 200, o: [5, 17], oe: -1, of: 1, r: 14 },
    relentless: { h: [0, 15.6], n: [0.6, 27], b: 0.4, f: [8, 0], g: [-6, 0], a: [4, 21], s: 150, o: [-4, 14], oe: -1, r: -4 },
    proud: { h: [-0.6, 16.4], n: [-1.4, 28.4], b: 0.6, f: [3.4, 0], g: [-3.4, 0], a: [13, 25], s: 2, o: [-8, 17], oe: -1, r: 5 }
  };
  Object.keys(WAY).forEach(function (m) { var p = WAY[m]; clip('rk_way_' + m, [260, 420, 420], { loop: true, loopFrom: 1, fast: 0.2 }, [p, breath(p, 0.6), breath(p, -0.3)]); });
  R.Read.way = function (m) { return WAY[m] ? 'rk_way_' + m : 'idle'; };
  R.Read.clip = function (k, marks) { return 'rk_' + k + (marks.indexOf('look') >= 0 ? 'l' : '') + (marks.indexOf('foot') >= 0 ? 'f' : '') + (marks.indexOf('hand') >= 0 ? 'h' : ''); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
