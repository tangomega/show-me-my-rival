// SHOW ME MY RIVAL - MERCIFUL, what becomes of the field (place7_9.js has the field, the state and the day). Quiet, cold, and wrong:
//   1 THE UNDERSIDE  the field was a strip, no thicker than a man is tall. The six stand on the other side of it with their feet to yours, and the
//                    sun that is to rise hangs under them.
//   2 THE MEADOW     it hangs overhead now, with the six on it and one flower growing down to you. You stand on a white plain where nothing grows.
//   3 THE RING       night, and in it one round piece of the morning. It is as large as he believes you; the six stand outside and look in.
// The sun is one ring, not a disc, until the day: every promise that is kept lets it rise a step here too (A.lv, 0 to 12, and A.y).
(function (R) {
  'use strict';
  var M = Math, round = M.round, Q = R.Pal.R7, hex = R.Pal.hex, K = R.Art.kit9, WAY = R.Art.way7;
  var N = Q.night, S = Q.steel, G = Q.gold, T = Q.teal, W = Q.wood, B = Q.bone, O = Q.stone, HZ = K.HZ, OUT = null;
  // the two cold hours: what K.dye and the figures are painted with
  var COLD = [
    { sky: [[N[1], 999], [N[2], 120], [S[1], 74], [S[2], 40]], low: [[S[2], 0], [S[1], 46], [N[2], 84]], cloud: S[1], sun: B[5], field: T[1], blade: T[2], soil: W[1], deep: W[0], dark: T[0], near: T[0], reed: T[0], edgy: T[1], man: N[0], lamp: G[5] },
    { sky: [[S[3], 999], [S[4], 96], [S[5], 50]], low: [], cloud: S[5], sun: G[3], field: T[1], blade: T[2], soil: S[4], deep: S[3], dark: T[0], near: N[1], reed: T[0], edgy: T[2], man: N[1], lamp: G[4] }];
  COLD.forEach(function (h) { var p = K.BODY.slice(); function add(c) { if (c && p.indexOf(c) < 0) p.push(c); } h.sky.concat(h.low).forEach(function (b) { add(b[0]); }); [h.cloud, h.sun, h.field, h.blade, h.soil, h.deep, h.dark, h.near, h.reed, h.edgy, h.man, h.lamp, G[4], T[3]].forEach(add); h.pal = p; });
  R.Art.PLACE7[9].pals = R.Art.PLACE7[9].pals.concat(COLD.map(function (h) { return h.pal; }));
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(round(x), round(y), round(w), round(h)); }
  // the edges of things, cut with a knife: long flats and a few steps, as the bands of the sky are
  var STEP = [0, 0, 1, 1, 1, 3, 3, 2, 2, 2, 2, 0, 0, 0, 1, 4, 4, 4, 5, 5, 3, 3, 1, 1, 0, 0, 0, 2, 2, 1];
  function edged(g, c, y, i, up) { var x, k; g.fillStyle = hex[c]; for (x = 0; x < 180; x += 6) { k = STEP[(x / 6 + i * 7) % 30] * (up ? -1 : 1); g.fillRect(x, k < 0 ? y + k : y, 6, M.abs(k) + 1); } }
  function ring(g, c, x, y, r, w, from, to) {
    var j, a, b; g.fillStyle = hex[c]; x = round(x); y = round(y);
    for (j = -r; j < r; j++) { if (y + j < from || y + j >= to) continue; a = round(M.sqrt(r * r - (j + 0.5) * (j + 0.5))); b = r - w; b = M.abs(j + 0.5) < b ? round(M.sqrt(b * b - (j + 0.5) * (j + 0.5))) : 0; if (b) { g.fillRect(x - a, y + j, a - b, 1); g.fillRect(x + b, y + j, a - b, 1); } else g.fillRect(x - a, y + j, a * 2, 1); }
  }
  R.Art.build9 = function* () {
    var j; OUT = [];
    for (j = 0; j < 3; j++) { OUT[j] = K.SIX.map(function (q) { return K.mite(j ? q.b : q.a, j === 1 ? COLD[1].man : j ? S[1] : N[0], (j ? q.bl : q.l).concat(G[5])); }); yield; }
    OUT.flower = K.lettered(K.FLOWER[2], { w: B[5], v: B[4], g: G[4], n: T[2] }); yield;
  };
  function tint(i) { var A = K.A(), k = 10 + i; if (A.tint !== k) { K.dye(COLD[i]); A.tint = k; } }
  function upside(g, y) { g.save(); g.translate(0, y); g.scale(1, -1); }
  function row(g, A, i, cx, y) { R.Art.paint7.put(g, A.grass[A.f][i], cx, y); }
  function shade(g, c, a, cx, fy) { if (a.hidden || a.y < -30) return; var x = round(a.x - cx); box(g, c, x - 11, fy + 1, 22, 2); box(g, c, x - 8, fy + 3, 15, 1); }

  // ---------------------------------------------------------------- 1 the underside
  var ROOT = [[8, 9], [23, 14], [41, 7], [60, 12], [77, 18], [96, 8], [113, 13], [131, 10], [150, 16], [168, 8]], AT = [-8, 22, 52, 118, 150, 178], THICK = 15;
  function strip(g, h, A, cx, fy, bot, now) {
    var i, q, x, hz = fy + HZ, lo = fy + THICK, y = lo + 62 - (A.lv - 3) * 7, sink = round((1 - WAY.u) * 90);
    box(g, h.sky[0][0], 0, 0, 180, hz); for (i = 1; i < h.sky.length; i++) { q = hz - h.sky[i][1]; box(g, h.sky[i][0], 0, q, 180, hz - q); edged(g, h.sky[i][0], q, i, true); }
    // the sky goes on below, the other way round
    for (i = 0; i < h.low.length; i++) { q = lo + h.low[i][1] + sink; box(g, h.low[i][0], 0, q, 180, M.max(0, fy + bot - q)); if (i) edged(g, h.low[i - 1][0], q, i + 2, false); }
    ring(g, h.sun, 90 - cx * 0.06, y + sink, 24, 3, lo, fy + bot); box(g, G[5], 0, lo + 1, 180, sink ? 0 : 1);
    box(g, h.field, 0, hz, 180, 17); edged(g, h.field, hz, 1, true); box(g, h.blade, 0, hz, 180, 1);
    box(g, h.soil, 0, fy, 180, THICK + sink); box(g, h.deep, 0, lo - 5, 180, 5 + sink); edged(g, h.deep, lo - 6, 3, true);
    if (!sink) {
      for (i = 0; i < ROOT.length; i++) { x = ((ROOT[i][0] - cx) % 180 + 180) % 180; box(g, h.deep, x, lo, 1, ROOT[i][1] >> 1); }
      upside(g, lo); for (i = 0; i < 6; i++) g.drawImage(OUT[1][i], round(AT[i] - cx * 0.9), -17, 16, 17); g.restore();      // their feet to yours
    }
  }
  // ---------------------------------------------------------------- 2 the meadow overhead
  function plain(g, h, A, cx, fy, bot, now) {
    var i, q, hz = fy + HZ, top = fy - 104 - round((1 - WAY.u) * 60), st = A.st, x;
    box(g, h.sky[0][0], 0, 0, 180, hz); for (i = 1; i < h.sky.length; i++) { q = hz - h.sky[i][1]; box(g, h.sky[i][0], 0, q, 180, hz - q); edged(g, h.sky[i][0], q, i + 1, true); }
    if (WAY.step !== 3) ring(g, h.sun, 90 - cx * 0.06, hz + 26 - (A.lv - 6) * 9, 38, 3, 0, hz);
    box(g, S[3], 0, hz - 1, 180, 1); box(g, B[5], 0, hz, 180, bot - HZ); for (i = 0; i < 7; i++) { q = [3, 7, 12, 19, 27, 38, 52][i]; box(g, h.soil, ((i * 67 - cx * (0.4 + i * 0.12)) % 260 + 260) % 260 - 60, hz + q, 30 + i * 9, i > 3 ? 2 : 1); }      // white ground, a few flat lines in it
    if (WAY.step === 3) top = fy - 104; upside(g, top); box(g, h.field, 0, 0, 180, top); box(g, h.blade, 0, 0, 180, 1); for (i = 0; i < 6; i++) g.drawImage(OUT[0][i], round(K.SIX[i].x - cx * 0.1) - 3, -16, 16, 17); row(g, A, 0, cx, 22); row(g, A, 1, cx, 20); g.restore(); box(g, h.dark, 0, 0, 180, top - 43);
    x = round(90 - cx * 0.5); q = top + 26; box(g, h.edgy, x, 0, 1, q - 4); box(g, h.edgy, x - 3, q - 16, 3, 1); box(g, h.edgy, x - 4, q - 15, 2, 3); g.save(); g.translate(x, q); g.scale(1, -1); g.drawImage(OUT.flower, -(OUT.flower.width >> 1), 0); g.restore();
    if (st) { shade(g, h.soil, st.p, cx, fy); shade(g, h.soil, st.r, cx, fy); }
  }
  R.Art.more9 = function (g, i, cx, fy, bot, now) { tint(i - 1); (i === 1 ? strip : plain)(g, COLD[i - 1], K.A(), cx, fy, bot, now); };
  R.Art.over9 = function (g, i, cx, fy) { if (i !== 1) return; g.save(); g.beginPath(); g.rect(0, 0, 180, fy + 4); g.clip(); row(g, K.A(), 0, cx, fy); g.restore(); };
  R.Art.light9 = function (q, i) { if (i > 2) return; q.pal = COLD[i - 1].pal; q.body = i === 1 ? [0.96, 0.96, 1] : [1, 1, 1]; q.sky = i === 1 ? [0.16, 0.22, 0.28] : [0.1, 0.12, 0.14]; };

  // ---------------------------------------------------------------- 3 a round piece of morning
  var CY = -38;
  // it goes with the two of them, but slowly, and only when they have left the middle of it
  var MID = { x: 90, on: false };
  function middle(cx) { var A = K.A(), to = A.st ? (A.st.p.x + A.st.r.x) / 2 : 90, d = to - MID.x; if (M.abs(d) > 150) MID.x = to; else if (M.abs(d) > 16) MID.on = true; if (M.abs(d) < 2) MID.on = false; if (MID.on) MID.x += d < 0 ? -1 : 1; return MID.x - cx; }
  function wide() { var A = K.A(); return round((64 + (A.lv - 8) * 9) * M.min(1, WAY.u * 1.6)); }      // it opens like an eye
  R.Art.night9 = function (g, cx, fy, bot) {
    var i, r = wide(), x, m = middle(cx); if (WAY.u < 0.7) { plain(g, COLD[1], K.A(), cx, fy, bot, 0); return; } box(g, N[0], 0, 0, 180, fy + bot);
    for (i = 0; i < 6; i++) { x = i < 3 ? m - r - 4 - i * 9 : m + r - 10 + (i - 3) * 9; g.drawImage(OUT[2][i], round(x), fy - 14 + (i % 3) * 3, 16, 17); }
  };
  R.Art.ring9 = function (g, cx, fy) { var r = wide(), j, a, x = round(MID.x - cx), y = fy + CY; g.beginPath(); for (j = -r; j < r; j++) { a = round(M.sqrt(r * r - (j + 0.5) * (j + 0.5))); g.rect(x - a, y + j, a * 2, 1); } g.clip(); };
  R.Art.round9 = function (g, cx, fy, now) { ring(g, G[4], MID.x - cx, fy + CY, wide() + 2, 2, -99, 999); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
