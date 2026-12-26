// SHOW ME MY RIVAL 2.0 - one night, three ways (scene 'nledger'): what the three deeds give and cost, in the true words of the rules (night_main.js price()).
//   R.Engine.go('nledger', { page: 1..3 | 'all', done })     1 broke him, 2 let him up, 3 betrayed him; 'all' holds the three together with the question
// Colour is what you did: the ink of a deed runs over a page without colour. A tap calls done.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, E, T, W = 180;
  var DEED = [
    { hue: 1, name: 'BROKE HIM', get: '+5', what: 'HEALTH IN THE NEXT ROOM.', cost: 'HE KEEPS NO HABITS. YOU CANNOT READ HIM.', short: ['5 HEALTH FOR THE NEXT ROOM', 'YOU CANNOT READ HIM'] },
    { hue: 2, name: 'LET HIM UP', get: '', what: 'HE KEEPS HIS HABITS. YOUR FILE ON HIM STAYS TRUE.', cost: 'NO REWARD.', short: ['YOUR FILE ON HIM STAYS TRUE', 'NO REWARD'] },
    { hue: 3, name: 'BETRAYED HIM', get: '-4', what: 'TO HIS HEALTH. HE COMES HURT.', cost: 'YOUR FILE ON HIM LIES.', short: ['HE COMES WITH 4 LESS HEALTH', 'YOUR FILE ON HIM LIES'] }];
  // ------------------------------------------------------------------ the drawings: w wide, h high, the floor at f
  function gate(p, w, h) {                                           // shut on red: what is left of a hand, and what runs out under the door
    var c = w / 2, f = h - M.round(h * 0.16), a = h * 0.32, s = (f - a * 1.3) * 0.92, i, x; p.rect(0, 0, w, h, 3); p.rect(0, 0, w, h * 0.3, 4); p.rect(0, f, w, h - f, 1);
    p.arch(c, f, a + 7, s, 0, (a + 7) * 1.75); p.arch(c, f, a + 1, s, 2, (a + 1) * 1.75); p.arch(c, f, a - 2, s, 0, (a - 2) * 1.75);
    for (i = -3; i <= 3; i++) if (i) p.line(c + i * a * 0.27, f - s * (1.62 - M.abs(i) * 0.14), c + i * a * 0.27, f, 1, 1); [0.28, 0.82].forEach(function (y) { p.rect(c - a + 3, f - s * y - 3, a * 2 - 6, 4, 2); for (i = -3; i < 4; i++) p.rect(c + i * a * 0.27 - 1, f - s * y - 2, 2, 2, 5); });
    p.rect(c - 1, f - s * 1.9, 3, s * 1.9, 6); p.rect(c - 2, f - s * 0.4, 5, s * 0.4, 5);
    x = h / 100; var y = f - 27 * x, H = function (d, t) { p.poly([c - 1, y - 6 * x - d, c + 12 * x, y - 6 * x - d, c + 21 * x, y - 1 * x, c + 24 * x + d, y + 7 * x, c + 21 * x + d, y + 11 * x + d, c + 11 * x - d, y + 8 * x + d, c + 8 * x, y + 4 * x + d, c - 1, y + 4 * x + d], t); [[9, 7, 5, 20], [14.5, 9, 12, 27], [20, 9.5, 19.5, 28], [25, 8, 27, 23]].forEach(function (q) { p.line(c + q[0] * x, y + q[1] * x, c + q[2] * x, y + q[3] * x, t, 3.4 * x + d * 2, 2.2 * x + d * 2); }); p.line(c + 22 * x, y + 1 * x, c + 32 * x, y + 14 * x, t, 3 * x + d * 2, 2 * x + d * 2); };
    p.rect(c - 5, y - 12 * x, 42 * x, 38 * x, 0); H(2, 0); H(0, 6); p.rect(c - 1, y - 6 * x, 5 * x, 10 * x, 4); p.line(c + 5 * x, y - 6 * x, c + 5 * x, y + 4 * x, 0, 1.4 * x); [11, 17, 22.5].forEach(function (i) { p.line(c + i * x, y + 6 * x, c + i * x, y + 13 * x, 0, 1); }); [2, 6].forEach(function (i, j) { p.line(c + i * x, y + 3 * x, c + i * x, y + (13 + j * 6) * x, 4, 1.4 * x); });
    p.poly([c - 4, f, c + 6, f, c + 22 * x, f + 5, c + 14 * x, h, c - 26 * x, h, c - 18 * x, f + 6], 5); p.poly([c + 24 * x, f + 8, c + 40 * x, f + 9, c + 36 * x, f + 12, c + 26 * x, f + 11], 5);
  }
  function candles(p, w, h) {                                        // two of them: one was lit from the other
    var c = w / 2, f = h - M.round(h * 0.16), z = h / 100, i, a, l; p.rect(0, 0, w, h, 1); for (i = 0; i < 26; i++) { a = i / 26 * M.PI * 2 + 0.1; l = (i % 2 ? 44 : 62) * z; p.poly([c + M.cos(a) * 22 * z, 36 * z + M.sin(a) * 20 * z, c + M.cos(a - 0.05) * l * 1.3, 36 * z + M.sin(a - 0.05) * l, c + M.cos(a + 0.05) * l * 1.3, 36 * z + M.sin(a + 0.05) * l], 2); }
    p.disc(c, 36 * z, 37 * z, 2, 29 * z); p.disc(c, 35 * z, 27 * z, 3, 21 * z); p.disc(c, 34 * z, 19 * z, 4, 14 * z); p.rect(0, f, w, h - f, 0); p.poly([c - 46 * z, f, c + 46 * z, f, c + 60 * z, h, c - 60 * z, h], 2);
    [[-11, 46, 9], [11, 58, 8]].forEach(function (q, j) {
      var x = c + q[0] * z, y = q[1] * z, b = q[2] * z; p.rect(x - b - 1, y - 1, b * 2 + 2, f - y + 1, 0); p.rect(x - b, y, b * 2, f - y, 4); p.rect(x + (j ? -b : b * 0.2), y, b * 0.8, f - y, j ? 5 : 3); p.rect(j ? x + b * 0.4 : x - b, y, b * 0.6, f - y, j ? 3 : 5); for (i = 0; i < 4; i++) p.line(x - b + 2 + i * b * 0.55, y, x - b + 2 + i * b * 0.55, y + (6 + (i * 7 + j * 5) % 11) * z, 6, 2 * z);
      p.disc(x, f, b * 1.9, 0, 4 * z); p.line(x, y, x, y - 5 * z, 0, 1); y -= 4 * z; p.poly([x - 5 * z, y - 4 * z, x - 3 * z, y - 11 * z, x + (j ? -3 : 3) * z, y - 25 * z, x + 5 * z, y - 9 * z, x + 4 * z, y - 1 * z, x - 2 * z, y], 5); p.poly([x - 2 * z, y - 3 * z, x + (j ? -1 : 1) * z, y - 15 * z, x + 3 * z, y - 5 * z, x, y - 1], 6);
    });
  }
  function door(p, w, h) {                                           // it stands open. Nobody is in it; the blade is still on the step
    var c = w / 2, f = h - M.round(h * 0.2), z = h / 100, a = 21 * z, s = 40 * z, i; p.rect(0, 0, w, h, 0); for (i = 0; i < 9; i++) p.rect((i * 53 % 100) / 100 * w, i * 11 * z, 16 * z, 1, 1);
    p.poly([c - a, f, c + a, f, c + 62 * z, h, c - 50 * z, h], 3); p.poly([c - a + 6, f, c + a - 4, f, c + 40 * z, h, c - 26 * z, h], 5);
    p.arch(c, f, a + 6, s, 1, (a + 6) * 1.7); p.arch(c, f, a + 1, s, 0, (a + 1) * 1.7); p.arch(c, f, a, s, 4, a * 1.7); p.arch(c, f, a - 5 * z, s, 6, a * 1.45);
    p.poly([c + a, f - s - 17 * z, c + a + 21 * z, f - s - 26 * z, c + a + 23 * z, f + 11 * z, c + a, f], 2); p.poly([c + a + 2, f - s - 13 * z, c + a + 19 * z, f - s - 20 * z, c + a + 20 * z, f + 8 * z, c + a + 2, f - 1], 1); [0.2, 0.75].forEach(function (y) { p.line(c + a, f - s * y, c + a + 21 * z, f - s * y * 1.05 + 4 * z, 3, 2 * z); });
    p.line(c - 27 * z, h - 4 * z, c + 9 * z, f + 5 * z, 0, 3.4 * z, 1.4 * z); p.line(c - 23 * z, h - 11 * z, c - 13 * z, h - 4 * z, 0, 2.6 * z); p.disc(c + 13 * z, f + 5 * z, 5 * z, 2, 2 * z); p.disc(c + 23 * z, f + 10 * z, 3 * z, 2, 1.4 * z);
  }
  var DRAW = [gate, candles, door];
  function pic(i, w, h, v) { return S.keep('l' + i + ',' + w + ',' + h + v, function () { var p = S.plate(w, h); DRAW[i](p, w, h); return p.ink(v, { warp: h > 110 ? 1 : 0.6, seed: i * 41 }); }); }
  function high(H) { return M.round(H * (H > 350 ? 0.5 : 0.45)); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function out(v) { v = cl(v); return 1 - (1 - v) * (1 - v); }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  // Words that are written while you look: n letters of the whole text are there
  function write(g, s, x, y, h, w, c, n, al) { var ls = S.wrap(s, h, w), i; for (i = 0; i < ls.length; i++) { if (n > 0) S.big(g, ls[i], x, y, h, c, { n: M.min(ls[i].length, M.floor(n)), align: al }); n -= ls[i].length + 1; y += M.round(h * 1.5); } return y; }

  function page(g, i, t) {
    var q = DEED[i], H = E.H, tall = H > 350, st = E.safe.top || 0, ph = high(H), v = S.beat(), y, u, k = out((t - 0.25) / 1.1), m = S.HUES[q.hue], z = tall ? 14 : 12, sec, x;
    // the drawing: first in soot, then its colour runs out of the middle of it
    g.drawImage(pic(i, W, ph, v).get(0), 0, 0); if (k > 0) { g.save(); if (k < 1) S.spread(g, 90, ph * 0.6, k * 260); g.drawImage(pic(i, W, ph, v).get(q.hue), 0, 0); g.restore(); }
    S.slab(g, ph, H, true);
    u = cl((t - 0.7) / 0.35); x = S.wide(q.name, 24) > 164 ? S.fit(q.name, 24, 164) : 24; if (u > 0) { g.save(); g.beginPath(); g.rect(0, 0, 190 * u, H); g.clip(); S.stroke(g, -5, ph - 13, 190, 36, q.hue, i === 1 ? 4 : 3, 31 + i, true, true); g.restore(); }
    S.big(g, q.name, 90, ph - 7 + ((24 - x) >> 1), x, i === 1 ? S.INK : S.WHITE, { align: 'center', n: M.floor((t - 0.8) * 26), dry: 0 });
    y = ph + 31 + (tall ? 5 : 0); sec = t - 1.4; if (sec > 0) T(g, 'WHAT YOU GET', 9, y, R.Pal.hex[m[4]] ? m[4] : S.GREY); y += 13;
    if (q.get) { u = cl((sec - 0.15) / 0.18); if (u > 0) S.big(g, q.get, 8, y - 1 + M.round((1 - u) * -8), 28, S.WHITE); write(g, q.what, 52, y + 2, 12, 126, S.BONE, (sec - 0.3) * 42); y += 40; } else y = write(g, q.what, 9, y, z, 166, S.BONE, (sec - 0.15) * 42) + 1;
    y += tall ? 12 : 3; sec = t - 2.6; if (sec > 0) { R.D.rect(g, 9, y - (tall ? 6 : 2), M.min(162, sec * 700), 1, m[3]); T(g, 'WHAT IT COSTS', 9, y + 1, m[4]); } y += 14; write(g, q.cost, 9, y, z, 166, S.BONE, (sec - 0.15) * 42);
    for (u = 0; u < 3; u++) R.D.rect(g, 154 + u * 7, st + 6, 5, u === i ? 5 : 2, u === i ? S.WHITE : S.INK);
  }
  function all(g, t) {
    var H = E.H, st = E.safe.top || 0, qh = H > 350 ? 72 : 52, h = M.floor((H - st - qh - (E.safe.bottom || 0)) / 3), i, q, y, k, u, v = S.beat(), pw = 66, x = 74, z = H > 350 ? 15 : 14, m, s;
    R.D.rect(g, 0, 0, W, H, S.INK);
    for (i = 0; i < 3; i++) {
      q = DEED[i]; y = st + i * h; s = t - i * 0.45; k = out(s / 0.8); m = S.HUES[q.hue]; if (s <= 0) continue; g.save(); if (k < 1) S.spread(g, 30, y + h / 2, k * 230); g.beginPath(); g.rect(0, y, W, h - 3); g.clip(); g.drawImage(pic(i, pw, h, v).get(q.hue), 0, y); g.restore();
      u = cl((s - 0.25) / 0.3); if (u > 0) { g.save(); g.beginPath(); g.rect(0, 0, 60 + 125 * u, H); g.clip(); S.stroke(g, pw - 5, y + 4, 122, z + 9, q.hue, i === 1 ? 4 : 3, 41 + i, true, true); g.restore(); } S.big(g, q.name, x, y + 8, S.fit(q.name, z, 102), i === 1 ? S.INK : S.WHITE, { n: M.floor((s - 0.4) * 30), dry: 0 });
      var a = R.Font.wrap(q.short[0], 94), b = R.Font.wrap(q.short[1], 94), j; u = y + z + 11 + M.max(0, M.floor((h - z - 14 - (a.length + b.length) * 9 - 5) / 2));
      if (s > 0.8) { mark(g, x, u, true, m[4]); for (j = 0; j < a.length; j++, u += 9) T(g, a[j], x + 11, u, S.WHITE); } else u += a.length * 9; u += 4; if (s > 1.05) { mark(g, x, u, false, S.GREY); for (j = 0; j < b.length; j++, u += 9) T(g, b[j], x + 11, u, S.ASH); }
    }
    s = t - 2.1; y = st + h * 3; if (s > 0) { z = H > 350 ? 24 : 19; write(g, 'WHAT DO', 90, y + 3, z, 170, S.WHITE, s * 22, 'center'); write(g, 'YOU DO?', 90, y + 3 + M.round(z * 1.28), z, 170, S.WHITE, s * 22 - 8, 'center'); }
  }
  function mark(g, x, y, plus, c) { R.D.rect(g, x, y + 3, 7, 2, c); if (plus) R.D.rect(g, x + 2.5, y + 0.5, 2, 7, c); }
  var le = {
    enter: function (o) { E = R.Engine; T = R.NightUI.T; le.o = o || {}; le.t = 0; le.said = 0; var p = le.o.page || 1, i, v; for (v = 0; v < 3; v++) if (p === 'all') for (i = 0; i < 3; i++) pic(i, 66, M.floor((E.H - (E.safe.top || 0) - (E.H > 350 ? 72 : 52) - (E.safe.bottom || 0)) / 3), v); else pic(p - 1, W, high(E.H), v); },
    update: function (dt) { var a = le.t, b = le.t += dt, p = le.o.page || 1; function at(s) { return a < s && b >= s; } if (p === 'all') { if (at(0.02) || at(0.45) || at(0.9)) sfx('splash', 0.7, 0.6); if (at(2.1)) sfx('big_bell', 0.5, 0.6); } else { if (at(0.25)) sfx('splash', 0.6, 0.7); if (at(0.8)) sfx('seal', 0.8, 0.8); if (at(1.5) || at(2.7)) sfx('type', 1, 0.5); } },
    draw: function (g) { if (le.o.page === 'all') all(g, le.t); else page(g, (le.o.page || 1) - 1, le.t); },
    down: function () {}, up: function (x) { if (x > -999 && le.t > 0.5) le.key(); }, key: function () { if (le.o.done) { var f = le.o.done; le.o.done = null; f(); } }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nledger = le;
})(globalThis.RIVAL = globalThis.RIVAL || {});
