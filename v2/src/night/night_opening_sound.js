// SHOW ME MY RIVAL 2.0 - the sound of the opening (R.OpeningSound), made by the game itself: no recorded file. The same samples are in the film and in the game.
//   R.OpeningSound(shots, rate) -> { jobs: [functions, run them in this order, one or two a frame], out(): [left, right], seconds }
// shots: [[name, frames of 1/60 s], ...]. Every cut is a blow. A tone that seems to rise without end (Shepard's) gets faster with the cuts; then nothing; then the name.
(function (R) {
  'use strict';
  var M = Math, TAU = M.PI * 2;
  R.OpeningSound = function (shots, rate) {
    var T = 0, at = shots.map(function (s) { var a = T; T += s[1] / 60; return a; }), n = M.ceil(T * rate), dry = new Float32Array(n), wet = new Float32Array(n), L, Q, seed = 7, jobs = [], iT = shots.length - 1, tT = at[iT], tB = at[iT - 1];
    function rnd() { seed = (M.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2147483648 - 1; }
    // one sound: f(u, i) -> value, u seconds since it began; g loud, w how much goes into the room
    function put(t, len, g, w, f) { var a = M.floor(t * rate), m = M.min(n - a, M.floor(len * rate)), i, v; for (i = a < 0 ? -a : 0; i < m; i++) { v = f(i / rate, i) * g; dry[a + i] += v; wet[a + i] += v * w; } }
    function noise(lo, hi) { var a = 0, b = 0, c = 0, k = 1 - M.exp(-TAU * hi / rate), q = 1 - M.exp(-TAU * lo / rate); return function () { a += (rnd() - a) * k; b += (a - b) * k; c += (b - c) * q; return (b - c) * 2.2; }; }
    function boom(t, f, k, g) { var ph = 0, z = noise(90, 420); put(t, 5 / k, g, 0.5, function (u) { ph += TAU * f * (1 + 2.4 * M.exp(-u * 26)) / rate; return M.tanh((M.sin(ph) + 0.35 * M.sin(ph * 2.01) + z() * M.exp(-u * 16) * 1.6) * 1.7) * M.exp(-u * k); }); }
    // iron: tones that do not belong together
    function iron(t, f, k, g, w) { var P = [1, 1.483, 2.137, 2.91, 3.77, 5.18], z = noise(1500, 6000); put(t, 4.5 / k, g, w === undefined ? 0.9 : w, function (u) { var v = 0, i; for (i = 0; i < 6; i++) v += M.sin(TAU * f * P[i] * u + i) * M.exp(-u * k * (0.6 + i * 0.55)) / (1 + i * 0.35); return v * 0.4 + z() * M.exp(-u * 60) * 0.9; }); }
    function stone(t, g) { var z = noise(200, 1500), y = noise(60, 200); put(t, 0.5, g, 0.8, function (u) { return z() * M.exp(-u * 17) + y() * M.exp(-u * 9) * 1.4; }); }
    function sweep(t, len, g) { var z = noise(700, 3600), y = noise(180, 700); put(t - len, len, g, 0.6, function (u) { var k = u / len; return (z() * k * k + y() * k) * k * k; }); }
    // voices: one turn of a wave with the hollow of a mouth in it, read by four singers a note
    var TB = null; function table() { TB = new Float32Array(2048); for (var h = 1; h < 26; h++) { var fr = h * 130, a = (M.exp(-M.pow((fr - 420) / 260, 2)) + 0.5 * M.exp(-M.pow((fr - 1050) / 300, 2)) + 0.22 * M.exp(-M.pow((fr - 2600) / 500, 2)) + 0.05) / M.sqrt(h), p = h * h * 0.7, i; for (i = 0; i < 2048; i++) TB[i] += a * M.sin(TAU * h * i / 2048 + p); } }
    function sing(t, len, f, g, up) { if (!TB) table(); [-0.006, -0.002, 0.003, 0.007].forEach(function (d, s) { var ph = s * 500; put(t, len, g, 1.1, function (u) { ph += 2048 * f * (1 + d + 0.004 * M.sin(u * (4.6 + s * 0.3) + s)) / rate; var i = ph | 0, e = M.min(1, u / up) * M.min(1, (len - u) / 1.6); return TB[i & 2047] * e * 0.4; }); }); }
    // --- before the first cut: wind over the drop under the bridge, the hum of the light in the gate, your steps. From the gate on they get smaller, and everything else gets larger
    jobs.push(function () { var z = noise(120, 500), y = noise(500, 1500), a = tB; put(0, a, 0.15, 0.4, function (u) { return (z() * (0.7 + 0.3 * M.sin(u * 1.1)) + y() * 0.25 * M.sin(u * 0.6 + 1)) * M.min(1, u / 0.8); }); });
    jobs.push(function () { var l = at[1]; put(0.1, l - 0.1, 0.055, 0.5, function (u) { var e = M.min(1, u / 1.2) * (u < 2.9 ? 0.6 + 0.4 * u / 2.9 : M.exp(-(u - 2.9) * 0.8)); return (M.sin(TAU * 73.4 * u) + 0.6 * M.sin(TAU * 110.2 * u) + 0.4 * M.sin(TAU * 146.9 * u) * (1 + 0.4 * M.sin(u * 2.3)) + 0.22 * M.sin(TAU * 220.5 * u + M.sin(u * 3))) * e; }); });
    // a foot comes down every 0.596 seconds (R.Opening.WALK: 3.1 long, 5.2 a second), the last ones far inside
    for (var st = 0; st < 10; st++) (function (k) { var t = 0.298 + k * 0.596, far = M.pow(M.min(1, t / (400 / 60)), 2.5), g = M.exp(-far * 3.4); if (t > at[1] - 0.3) return; jobs.push(function () { var z = noise(140, 700), y = noise(1400, 4200), p = 0; put(t, 0.42, 0.62 * g, 0.9 + far, function (u) { p += TAU * (62 + 60 * M.exp(-u * 60)) / rate; return M.sin(p) * M.exp(-u * 24) * 0.8 + z() * M.exp(-u * 26) + y() * (M.exp(-u * 70) * 0.35 + (u > 0.05 ? 0.10 * M.exp(-(u - 0.05) * 30) : 0)); }); if (k % 2) iron(t + 0.03, 1720 + k * 9, 14, 0.012 * g, 1.2); }); })(st);
    // the gate behind you: we let go
    jobs.push(function () { boom(3.56, 36, 1.5, 0.34); iron(3.56, 146.8, 1.1, 0.07, 1.2); [73.4, 146.8, 220].forEach(function (f, j) { sing(3.5, at[1] - 3.5 + 0.2, f, 0.05 - j * 0.008, 2.2); }); });
    // --- the tone that rises and never arrives
    (function () { var x = 0, ph = [], i, k0, t1 = at[1] * 0.45, a = M.floor(t1 * rate), b = M.floor(tB * rate), N = 9, part = M.ceil((b - a) / 12); for (i = 0; i < N; i++) ph[i] = i;
      function piece(from) { return function () { for (i = from; i < M.min(b, from + part); i++) { var k = (i - a) / (b - a), v = 0, j, p, f, e, s; x += (0.05 + 0.95 * k * k * k) / rate; for (j = 0; j < N; j++) { p = (j + x) % N; f = 27.5 * M.pow(2, p); e = M.exp(-M.pow((p - 3.6) / 1.9, 2)); ph[j] += f / rate; s = ph[j] - M.floor(ph[j]); v += (M.sin(TAU * s) + 0.5 * (s * 2 - 1)) * e; } v = M.tanh(v * (0.35 + k * 0.9)) * (0.05 + 0.23 * k * k); dry[i] += v; wet[i] += v * 0.5; } }; }
      for (k0 = 0; k0 < 12; k0++) jobs.push(piece(a + k0 * part)); })();
    // --- the cuts. Rooms ring like blades, places fall like stone, the four last doors like both
    var D = [293.7, 311.1, 440, 466.2, 349.2, 587.3, 554.4, 415.3];
    shots.forEach(function (s, i) { if (!i || i >= iT - 1) return; var t = at[i], l = s[1] / 60, r = s[0].slice(0, 2) === 'r:', q = i / iT, big = M.min(1, 0.45 + l * 0.6) * (0.55 + 0.6 * q);
      jobs.push(function () { if (l > 0.32) sweep(t, M.min(0.5, l * 0.45), 0.2);
        if (s[0] === 'r:garden') { [293.7, 440, 587.3, 740].forEach(function (f, j) { sing(t, 1.5, f, 0.1 - j * 0.012, 0.02); }); boom(t, 73.4, 5, 0.35); return; }
        boom(t, r ? 58 : 41 + (i % 3) * 3, 3.2 + q * 7, 0.62 * big); if (r) iron(t, D[i % 8] * (1.5 + (i % 2)), 5 + q * 6, 0.2 * big); else { stone(t, 0.42 * big); iron(t, D[(i * 3) % 8] / 2, 3.4 + q * 5, 0.17 * big); }
        if (s[0].charAt(1) === '_') { iron(t, 146.8, 2.5, 0.24); [73.4, 110, 146.8, 155.6].forEach(function (f, j) { var p = 0; put(t, 0.4, 0.085, 0.6, function (u) { p += f / rate; var w = p - M.floor(p); return M.tanh((w * 2 - 1) * 3) * M.exp(-u * 5) * (u < 0.01 ? u * 100 : 1); }); }); } }); });
    jobs.push(function () { var z = noise(900, 5200), a = tB - 1.7; put(a, 1.7, 0.3, 0.3, function (u) { var k = u / 1.7; return z() * k * k * k; }); });
    // --- nothing. One light, almost too quiet to hear. Then the name
    jobs.push(function () { var a = M.floor(tB * rate), b = M.floor(tT * rate), i; for (i = a; i < n; i++) { dry[i] = 0; wet[i] = 0; } for (i = a; i < b; i++) dry[i] = 0.004 * M.sin(TAU * 2360 * i / rate); });
    jobs.push(function () { boom(tT, 31, 0.9, 1.15); boom(tT, 62, 2.2, 0.6); stone(tT, 1); iron(tT, 73.4, 0.55, 0.5, 1.2); iron(tT, 220.6, 0.9, 0.26, 1.2); iron(tT + 0.004, 881, 1.6, 0.1, 1.2); });
    [[0.05, 5.2, [73.4, 110, 146.8, 220, 349.2]], [4.4, 4.8, [58.3, 116.5, 174.6, 233.1, 293.7, 440]]].forEach(function (c) { c[2].forEach(function (f, j) { jobs.push(function () { if (tT + c[0] < T) sing(tT + c[0], M.min(c[1], T - tT - c[0]), f, 0.15 - j * 0.013, c[0] < 1 ? 0.5 : 1.8); }); }); });
    jobs.push(function () { var z = noise(260, 1100), y = noise(1200, 4200); put(tT, T - tT, 0.12, 0.3, function (u) { var w = M.pow(0.5 + 0.5 * M.sin(u * 1.7 - 1.2), 3); return z() * (0.25 + 0.6 * w) + y() * 0.3 * w; }); });
    // --- the room: eight echoes that feed each other. It is cut off before the name as well
    (function () { var len = [1423, 1777, 2083, 2411, 2777, 3209, 3583, 4001].map(function (d) { return M.round(d * rate / 32000 * 1.35); }), B = len.map(function (d) { return new Float32Array(d); }), P = [0, 0, 0, 0, 0, 0, 0, 0], lp = [0, 0, 0, 0, 0, 0, 0, 0], c0 = M.floor(tB * rate), c1 = M.floor((tB + 0.05) * rate), part = M.ceil(n / 12), q; L = new Float32Array(n); Q = new Float32Array(n);
      function piece(from) { return function () { var i, j, s, v, x, l, r, z = M.min(n, from + part); for (i = from; i < z; i++) { if (i === c1) for (j = 0; j < 8; j++) B[j].fill(0); s = 0; for (j = 0; j < 8; j++) { v = B[j][P[j]]; lp[j] += (v - lp[j]) * 0.42; s += lp[j]; } l = lp[0] - lp[2] + lp[4] - lp[6]; r = lp[1] - lp[3] + lp[5] - lp[7]; s *= 0.25; x = wet[i] * 0.3; for (j = 0; j < 8; j++) { B[j][P[j]] = (lp[j] - s) * 0.9 + x; if (++P[j] >= len[j]) P[j] = 0; } v = i >= c0 && i < c1 ? 1 - (i - c0) / (c1 - c0) : 1; L[i] = dry[i] + l * 0.75 * v; Q[i] = dry[i] + r * 0.75 * v; } }; }
      for (q = 0; q < 12; q++) jobs.push(piece(q * part)); })();
    jobs.push(function () { var i, e = M.floor(1.4 * rate), k; for (i = 0; i < n; i++) { k = i > n - e ? (n - i) / e : 1; L[i] = M.tanh(L[i] * 1.25) * 0.8 * k; Q[i] = M.tanh(Q[i] * 1.25) * 0.8 * k; } });
    return { jobs: jobs, seconds: T, out: function () { return [L, Q]; } };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
