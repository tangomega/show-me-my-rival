// The look: black, one ink per floor, and red for him alone. Up is warmer and closer, down is colder and farther.
(function (B) {
  'use strict';
  var A = B.Art = {};
  A.INK = { 5: '#a9bdd0', 4: '#d0663a', 3: '#c07a42', 2: '#b18a4c', 1: '#a89a6c', 0: '#b8b09a', '-1': '#8b8f8c', '-2': '#5e605f' };
  A.ZOOM = { 5: 1.0, 4: 1.3, 3: 1.2, 2: 1.12, 1: 1.05, 0: 1, '-1': 0.72, '-2': 0.5 };
  A.RED = '#e01818';
  A.FLOOR = 400;
  A.ink = function (y) { return A.INK[y] || A.INK[0]; };
  A.shade = function (hex, k) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + Math.round((n >> 16 & 255) * k) + ',' + Math.round((n >> 8 & 255) * k) + ',' + Math.round((n & 255) * k) + ')'; };
  A.hexa = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  // Engraver's hatching: short slanted strokes.
  A.hatch = function (g, r, x0, x1, y0, y1, n, col, a, slant) {
    g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = 1; g.beginPath();
    for (var i = 0; i < n; i++) { var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 14 + r() * 60; g.moveTo(x, y); g.lineTo(x + l * (slant == null ? 0.18 : slant), Math.min(y1, y + l)); }
    g.stroke(); g.globalAlpha = 1;
  };
})(window.B = window.B || {});
