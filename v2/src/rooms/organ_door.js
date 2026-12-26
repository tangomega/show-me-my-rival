// SHOW ME MY RIVAL 2.0 - the Organ on the map: what one sees of it from outside. A fan of pipes out of one corner, two of them sounding, over a row of keys
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'organ', name: 'THE ORGAN', lies: 'high', want: 'PLAY THE LAST NOTE', hard: 3, likes: null, late: false, gifts: { coal: 0 },
    window: function (p, L, D) {
      p.rect(2, 2, 38, 38, 0); [[82, 34, 3], [68, 38, L], [55, 40, 3], [42, 41, L], [29, 36, 3], [17, 34, 3]].forEach(function (q, i) { var a = q[0] * Math.PI / 180, lit = q[2] === L, r = q[1] * (lit ? 1.25 : 0.86), c = Math.cos(a), s = Math.sin(a); p.line(5 + c * 7, 33 - s * 7, 5 + c * r, 33 - s * r, lit ? L : D, 1.6, lit ? 7 : 4); if (lit) p.line(5 + c * 17 - s * 2, 33 - s * 17 - c * 2, 5 + c * 17 + s * 2, 33 - s * 17 + c * 2, 0, 1.2); });
      p.rect(0, 0, 2, 40, -1); p.rect(40, 0, 2, 40, -1); p.rect(0, 0, 42, 2, -1); p.rect(2, 31, 38, 9, 0); p.rect(3, 32, 36, 6, L); for (var i = 0; i < 7; i++) { p.rect(3 + i * 5.2, 32, 1, 6, 0); if ('1101110'.charAt(i) === '1') p.rect(6 + i * 5.2, 32, 3, 3, 0); }
    } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
