// Seeded random numbers, so tests and drawings repeat exactly.
(function (B) {
  'use strict';
  B.rng = function (seed) { var x = seed >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
  B.hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  B.srand = function (s) { return B.rng(B.hash(s)); };
})(typeof module !== 'undefined' ? (global.B = global.B || {}) : (window.B = window.B || {}));
