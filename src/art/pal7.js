// SHOW ME MY RIVAL - the seventh fight's own colours (ART7.md): thirteen ramps, dark to light, added to R.Pal behind the 32
// everyone shares. R.Pal.R7.<ramp> is the list of indices. Nothing outside the seventh fight may use them.
(function (R) {
  'use strict';
  var RAMPS = {
    cloth: '1a070c 3b0d14 67131c 97202a c8352f ec6446',// 32..37
    gold: '2a170b 5c3513 9a6320 d39a35 f7cf6a fff2c0', // 38..43
    bone: '2b2733 5a5363 8f8791 c2b8b4 e9e0d2 fffaf0', // 44..49
    steel: '141a26 2c3a4e 51667c 8499ab bccbd6 f2f8fb',// 50..55
    night: '070912 10162a 1c2745 2f4068 4c6493 7c97c0',// 56..61
    teal: '071a1f 0f343c 1d5c63 3b9296 82d2c9',        // 62..66
    violet: '150b22 2e1747 522873 8747a8 c98be0',      // 67..71
    ember: '2a0b08 6a1a0c b83a12 f37a24 ffc765',       // 72..76
    bronze: '1a130c 3d2a18 6b4a26 a07a3e d8b36a',      // 77..81
    patina: '12302c 2a5c52 519483 93cdb4',             // 82..85
    wood: '140e0c 2a1e19 493429 6f523d 9b7a5a c7a985', // 86..91
    stone: '0d0c12 1c1a24 302d3b 4b4757 6f6a7a 9d98a3',// 92..97
    witch: '14240a 3c6a14 86c62c e2ff8a'               // 98..101
  };
  var P = R.Pal, k, i, a, n;
  P.R7 = {};
  for (k in RAMPS) {
    a = RAMPS[k].split(' '); P.R7[k] = [];
    for (i = 0; i < a.length; i++) { n = parseInt(a[i], 16); P.R7[k].push(P.hex.length); P.hex.push('#' + a[i]); P.rgb.push([(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
