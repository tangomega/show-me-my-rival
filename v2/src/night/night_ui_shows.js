// SHOW ME MY RIVAL 2.0 - R.Shows: every rule as a small moving picture, in the hand of the blow card (R.NightUI.ring). A picture shows a cause and what comes of it, and begins again.
//   R.Shows.of(lines) -> id, or null       the picture that belongs to a card, by its heading (and by the deed it speaks of)
//   R.Shows.draw(g, id, x, y, t)            x: the middle, y: the top; W wide, H high, ink on paper. t: seconds, else the clock of the page: it goes on while the menu holds the fight
//   R.Shows.all                             the ids, for tools/night/shows.js
// NightUI.card and HuntUI.card ask here for every card that has no picture of its own. A new rule: SHOW.<id> below, and its heading in HEAD.
(function (R) {
  'use strict';
  var A = R.Shows = { W: 156, H: 64 }, S = R.Soot, D = R.D, M = Math, U = R.NightUI, T = U.T, P = R.Pal.R7, INK = S.INK, SOFT = S.DUST, DEEP = S.DEEP, RED = S.HIS, WHITE = S.WHITE, STEEL = P.stone[4], ICE = P.stone[6] || S.ASH, YOU = P.wood[3], SHOW = A.SHOW = {}, BEAT = { S: 'G', G: 'F', F: 'S' };

  // ------------------------------------------------------------------ the pieces
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(u) { u = cl(u); return u * u * (3 - 2 * u); }
  function mix(a, b, u) { return a + (b - a) * u; }
  // which part of the round it is: lengths in seconds -> [number, how far through it 0..1]
  function part(t, l) { var s = 0, i; for (i = 0; i < l.length; i++) s += l[i]; t %= s; for (i = 0; i < l.length; i++) { if (t < l[i]) return [i, t / l[i]]; t -= l[i]; } return [l.length - 1, 1]; }
  function rect(g, x, y, w, h, c) { D.rect(g, x, y, w, h, c); }
  function box(g, x, y, w, h, c) { rect(g, x, y, w, 1, c); rect(g, x, y + h - 1, w, 1, c); rect(g, x, y, 1, h, c); rect(g, x + w - 1, y, 1, h, c); }
  function sign(g, k, x, y, z, c) { S.sign(g, k, M.round(x - z / 2), M.round(y - z / 2), z, c || INK); }                      // around x, y
  function arrow(g, x, y, X, Y, c) { var l = M.sqrt((X - x) * (X - x) + (Y - y) * (Y - y)) || 1, u = (X - x) / l, v = (Y - y) / l; D.line(g, x, y, X - u * 4, Y - v * 4, c || INK, 2); D.poly(g, [X, Y, X - u * 6 - v * 4, Y - v * 6 + u * 4, X - u * 6 + v * 4, Y - v * 6 - u * 4], c || INK); }
  function yes(g, x, y, c) { D.line(g, x - 4, y, x - 1, y + 4, c || INK, 2); D.line(g, x - 1, y + 4, x + 5, y - 4, c || INK, 2); }
  function no(g, x, y, c) { D.line(g, x - 4, y - 4, x + 4, y + 4, c || RED, 2); D.line(g, x + 4, y - 4, x - 4, y + 4, c || RED, 2); }
  function rays(g, x, y, r, n, c, u) { var i, a; for (i = 0; i < n; i++) { a = i / n * M.PI * 2 + 0.3; D.line(g, x + M.cos(a) * (r + u * 3), y + M.sin(a) * (r + u * 3), x + M.cos(a) * (r + 3 + u * 5), y + M.sin(a) * (r + 3 + u * 5), c); } }
  function thing(g, t, x, y) { R.NightThing(g, t, M.round(x - 6), M.round(y - 6), INK, WHITE); }
  function cuts(g, x, y, n, c) { for (var i = 0; i < n; i++) D.line(g, x + i * 5, y + 7, x + 2 + i * 5, y, c || INK, 2); }                          // danger, as on the doors
  function word(g, s, x, y, c, al) { T(g, s, M.round(x), M.round(y), c || INK, al || 'center'); }
  // One of the two, 26 high, feet on y. o: { me: it is you, lean: -1 back .. 1 in, low: 0..1 how far he sinks, sword: 'S' | 'G' | 'F' | none, fall: 0..1, up: drawn on his head, bare: no sword, hue }
  function man(g, x, y, o) {
    o = o || {}; var d = o.me ? 1 : -1, h = (o.lean || 0) * 5 * d, l = (o.low || 0) * 6, f = o.up ? -1 : 1, body = o.me ? YOU : INK, q = { S: [5, -15], G: [6, -12], F: [-9, 6] }[o.sword] || [9, 8], i, hx, hy, sx, sy; x = M.round(x);
    if (o.fall) { x += d * -4 * o.fall; h -= d * 9 * o.fall; l += 13 * o.fall; }
    function Y(v) { return y + v * f; }
    hx = x + h; hy = -11 + l * 0.8; sx = x + h * 1.7; sy = -20 + l * 1.15; if (sy > -4) sy = -4;
    D.line(g, x - 4, Y(-1), hx, Y(hy), body, 4); D.line(g, x + 4, Y(-1), hx, Y(hy), body, 4); D.poly(g, [hx - 5, Y(hy + 3), hx + 5, Y(hy + 3), sx + 4, Y(sy), sx - 4, Y(sy)], body);
    if (!o.me) { D.line(g, sx, Y(sy + 1), sx - d * 9, Y(sy + 3 + M.sin((R.Engine.real || 0) * 5 + x) * 1.2), RED, 2); }
    D.disc(g, sx + d, Y(sy - 4), 4, o.me ? YOU : INK); rect(g, sx + (d > 0 ? 1 : -4), Y(sy - 4) - 2, 4, 5, WHITE); rect(g, sx + (d > 0 ? 3 : -3), Y(sy - 4) - 1, 1, 1, INK);
    if (!o.bare && !o.fall) { D.line(g, sx + d * 3, Y(sy + 5), sx + d * (3 + q[0]), Y(sy + 5 + q[1]), DEEP, 2); }
    for (i = 0; i < (o.blades || 0); i++) { D.line(g, sx - d * 2, Y(sy + 6 + i * 3), sx - d * (10 + i * 2), Y(sy - 8 + i * 6), INK, 2); D.line(g, sx - d * (6 + i * 2), Y(sy - 4 + i * 5), sx - d * (11 + i), Y(sy - 3 + i * 6), RED, 1); }
  }
  // how he stands before a blow k, u: how far he has gone into it
  var LEAN = { S: { lean: -1.5 }, G: { low: 1 }, F: { lean: 1.5 } };
  function him(g, x, y, k, u, o) { var q = LEAN[k] || {}, r = { lean: (q.lean || 0) * u, low: (q.low || 0) * u, sword: u > 0.6 ? k : null }, i; for (i in o || {}) r[i] = o[i]; man(g, x, y, r); }
  function flash(g, x, y, u) { if (u < 1) rays(g, x, y, 3, 7, RED, u * 2); }
  function floor(g, x, y, w, c) { rect(g, x, y, w, 2, c || INK); }

  // ------------------------------------------------------------------ the fight
  // How he leans, what that is, and what beats it
  SHOW.body = function (g, t) {
    var q = part(t, [1.6, 1.6, 1.6]); ['S', 'G', 'F'].forEach(function (k, i) {
      var x = 25 + i * 53, on = q[0] === i, u = on ? ease(q[1] * 2.6) : 1; if (on) rect(g, x - 22, 65, 44, 2, RED); him(g, x, 38, k, u); floor(g, x - 18, 38, 36, SOFT); word(g, { S: 'BACK', G: 'LOW', F: 'IN' }[k], x, 1, on ? RED : DEEP);
      sign(g, k, x - 13, 53, 14, SOFT); if (!on || q[1] > 0.3) { arrow(g, x - 4, 53, x + 3, 53, SOFT); sign(g, BEAT[k], x + 13, 53, 18); }
    });
  };
  // The sword says one thing, the hips another
  SHOW.lie = function (g, t) {
    var q = part(t, [1.1, 1.3, 1.6]), u = q[0] ? 1 : ease(q[1] * 1.6), i, a; him(g, 40, 50, 'G', u, { sword: u > 0.5 ? 'S' : null }); floor(g, 16, 50, 50, SOFT);
    if (q[0] > 0) { sign(g, 'S', 88, 14, 18, SOFT); no(g, 88, 14); word(g, 'HIS SWORD', 104, 11, DEEP, 'left'); } if (q[0] > 1) { for (i = 0; i < 40; i++) { a = i / 40 * 6.28; rect(g, 40 + M.cos(a) * 13, 43 + M.sin(a) * 9, 2, 2, RED); } sign(g, 'G', 88, 44, 18); yes(g, 88, 46, RED); word(g, 'HIS HIPS', 104, 41, INK, 'left'); }
  };
  // The sooner the deeper: one blow as a line, a mark runs along it
  SHOW.when = function (g, t) {
    var q = part(t, [2.4, 1]), u = q[0] ? 1 : q[1], x = 8 + u * 140, z = [[8, 'EARLY', SOFT], [34, 'DEEP', RED], [76, 'A HIT', INK], [118, 'TURNED', DEEP]], i; him(g, 78, 30, 'S', ease((u - 0.19) * 3), { sword: u > 0.55 ? u > 0.86 ? 'F' : 'S' : null });
    for (i = 0; i < 4; i++) { rect(g, z[i][0], 38, (z[i + 1] || [148])[0] - z[i][0] - 2, i === 1 ? 9 : i === 2 ? 6 : 3, z[i][2]); word(g, z[i][1], (z[i][0] + (z[i + 1] || [148])[0]) / 2 - 1, 51, z[i][2] === SOFT ? DEEP : z[i][2]); } D.poly(g, [x, 37, x - 4, 31, x + 4, 31], INK);
  };
  SHOW.blows = function (g) { U.ring(g, 78, 2); };

  // ------------------------------------------------------------------ the rooms: how each is won
  SHOW.nave = function (g, t) {
    var q = part(t, [0.9, 0.9, 0.9, 1.5]), at = [64, 82, 100, 118], i = q[0], u = ease(q[1] * 3 - 1), hit = i < 3 && q[1] > 0.33 && q[1] < 0.7, x = i < 3 ? mix(at[i], at[i + 1], u) : 118 + 22 * ease(q[1] * 2), j; floor(g, 6, 48, 122); for (j = 0; j < 7; j++) rect(g, 10 + j * 18, 51, 1, 3, DEEP);
    rect(g, 128, 14, 3, 36, INK); rect(g, 126, 12, 26, 3, INK); rect(g, 148, 14, 3, 50, INK); word(g, 'GATE', 139, 1, DEEP); man(g, x - 24, 48, { me: true, lean: hit ? 1.4 : 0.3, sword: hit ? 'F' : null });
    if (i < 3) { man(g, x, 48, { lean: hit ? -1.2 : 0 }); if (hit) flash(g, x - 9, 32, (q[1] - 0.33) * 3); sign(g, ['G', 'S', 'F'][i], x - 24, 10, 14); arrow(g, x - 6, 58, x + 10, 58, RED); } else man(g, x, 48 + 26 * ease(q[1] * 2 - 0.5), { fall: ease(q[1] * 2) });
  };
  SHOW.kiln = function (g, t) {
    var q = part(t, [1.2, 1.1, 0.9, 1.3]), hot = q[0] > 0, s = q[0] === 2 ? 1 : 0, i, a, f; floor(g, 76, 50, 72); him(g, 116, 50, q[0] === 0 ? 'S' : 'S', q[0] === 0 ? ease(q[1] * 2) : q[0] === 1 ? 0.2 : q[0] === 2 ? 0.4 : 0, q[0] === 3 ? { fall: ease(q[1] * 3) } : {}); man(g, 90, 50, { me: true, lean: q[0] === 2 || q[0] === 0 && q[1] > 0.7 ? 1.3 : 0, sword: 'F' });
    if (q[0] === 0 && q[1] > 0.7 || s && q[1] > 0.5) flash(g, 106, 36, (q[1] - 0.5) * 2); word(g, q[0] < 1 ? 'WHILE HE LEANS' : q[0] < 2 ? 'IT GLOWS' : 'AGAIN', 112, 4, q[0] === 1 ? RED : DEEP);
    if (hot) { for (i = 0; i < 9; i++) { a = i / 9 * 6.28; f = 3 + 3 * M.abs(M.sin(t * 7 + i * 2)); D.poly(g, [36 + M.cos(a) * 14 - M.sin(a) * 3, 32 + M.sin(a) * 14 + M.cos(a) * 3, 36 + M.cos(a) * 14 + M.sin(a) * 3, 32 + M.sin(a) * 14 - M.cos(a) * 3, 36 + M.cos(a) * (15 + f), 32 + M.sin(a) * (15 + f) - 2], RED); } } sign(g, 'G', 36, 32, hot ? 26 : 22, hot ? RED : INK);
  };
  SHOW.bell = function (g, t) {
    var q = part(t, [0.9, 0.7, 0.7, 1]), r = M.floor(t / 3.3) % 3, n = r + (q[0] === 3 ? 1 : 0), sw = q[0] === 3 ? M.sin(q[1] * 18) * 5 * (1 - q[1]) : 0, i; rect(g, 44, 0, 2, 9, INK); D.poly(g, [40 + sw * 0.3, 8, 50 + sw * 0.3, 8, 54 + sw * 0.8, 24, 60 + sw, 32, 30 + sw, 32, 36 + sw * 0.8, 24], INK); D.disc(g, 45 + sw * 1.4, 35, 3, DEEP);
    if (q[0] === 3) { rays(g, 45, 22, 20, 10, RED, q[1]); } if (q[0] < 3) sign(g, ['S', 'G', 'F'][r], 45, q[0] === 0 ? 52 - 0 * ease(q[1] * 2) : 52, 16); for (i = 0; i < 2; i++) (q[0] > i + 0 && (q[0] > i + 1 || q[1] > 0.4) || q[0] === 3 ? rect(g, 62 + i * 8, 49, 5, 5, INK) : box(g, 62 + i * 8, 49, 5, 5, DEEP)); word(g, 'TURNS', 69, 57, DEEP);
    for (i = 0; i < 3; i++) if (i < n) D.disc(g, 104 + i * 16, 14, 6, RED); else { D.disc(g, 104 + i * 16, 14, 6, DEEP); D.disc(g, 104 + i * 16, 14, 5, WHITE); } word(g, n + ' OF 3', 120, 27); rect(g, 100, 40, 40, 1, SOFT); man(g, 120, 39, { up: true, low: r === 1 && q[0] < 3 ? 0.9 : 0 });
  };
  SHOW.moon = function (g, t) {
    var q = part(t, [1.4, 1.4, 1.4, 1.2]), n = q[0] + (q[1] > 0.55 ? 1 : 0), k = ['S', 'G', 'F'][q[0] % 3], way = q[0] === 1, x, y, c; if (n > 3) n = 3;
    for (y = -26; y <= 26; y++) for (x = -26; x <= 26; x++) if (x * x + y * y <= 676) { c = M.floor(((M.atan2(x, -y) + 6.2832) % 6.2832) / 2.0944); rect(g, 34 + x, 32 + y, 1, 1, c >= n ? RED : x * x + y * y > 600 ? INK : S.ASH); } if (q[0] < 3) { D.disc(g, 34, 32, 12, WHITE); sign(g, k, 34, 32, 18); }
    if (q[0] < 3) { word(g, way ? 'HE THROWS IT' : 'YOU LAND IT', 112, 6, DEEP); if (way) { man(g, 84, 46, {}); sign(g, k, 84, 58, 11); word(g, 'YOU', 132, 22, DEEP); sign(g, BEAT[k], 132, 40, 20); arrow(g, 120, 40, 98, 40, RED); } else { man(g, 92, 50, { me: true, lean: q[1] > 0.4 ? 1.2 : 0, sword: 'F' }); sign(g, k, 124, 38, 20); } } else word(g, 'WON', 112, 28, RED);
  };
  // he slides back, his heels go over, he goes in. Then you, with the water behind you: a late answer, and it is behind him
  SHOW.ice = function (g, t) {
    var late = R.NightWatch.on, q = part(t, late ? [1, 1.1, 1.5, 0.9, 1.5] : [1, 1.1, 1.5]), i = q[0], u = ease(q[1] * 2.4 - 0.8), hit = i < 3 && q[1] > 0.3 && q[1] < 0.6, x, a, j; D.poly(g, [24, 44, 122, 44, 116, 52, 32, 52], S.ASH); rect(g, 24, 43, 98, 2, INK); for (j = 0; j < 13; j++) rect(g, j * 12 + (M.floor(t * 3) % 2) * 3, 55 + j % 2 * 3, 7, 1, INK);
    if (i < 3) {
      x = i === 0 ? mix(72, 95, u) : i === 1 ? mix(95, 118, u) : 118 + 20 * ease(q[1] * 3 - 0.9); a = i === 2 && q[1] > 0.4; man(g, (i === 2 ? 118 : x) - 24, 43, { me: true, lean: hit ? 1.4 : 0, sword: 'F' });
      if (!a) { man(g, x, 43, { lean: hit ? -1.4 : i === 1 && u >= 1 ? 0.9 * M.sin(t * 14) : 0 }); if (hit) flash(g, x - 9, 27, (q[1] - 0.3) * 3); if (i < 2 && u > 0 && u < 1) { D.line(g, x - 14, 40, x - 9, 40, SOFT); arrow(g, x - 24, 8, x, 8, RED); } if (i === 1 && u >= 1) word(g, 'HEELS OVER', 104, 4, RED); }
      else for (j = 0; j < 6; j++) D.line(g, 136 + (j - 2.5) * 3, 54, 136 + (j - 2.5) * 5, 54 - 14 * M.sin(cl((q[1] - 0.4) * 1.8) * 3.14) * (1 - M.abs(j - 2.5) / 5), INK, 2);
      if (a) word(g, 'IN', 136, 26, RED); return;
    }
    if (i === 3) { man(g, 29, 43, { me: true, lean: 0.6 * M.sin(t * 14), sword: 'F' }); man(g, 54, 43, { lean: q[1] > 0.6 ? 1.2 : 0 }); word(g, 'ANSWER LATE', 104, 10, DEEP); return; }
    a = 3.1416 * ease(q[1] * 2.6); man(g, 41 + 13 * M.cos(a), 43 - 3 * M.sin(a), { lean: a > 3.1 ? 1 * M.sin(t * 14) : 0 }); man(g, 41 - 13 * M.cos(a), 43 + 3 * M.sin(a), { me: true, sword: 'F' }); word(g, 'YOU CHANGE PLACES', 106, 4, RED); if (a > 3.1) word(g, 'NOW IT IS HIS EDGE', 104, 26, DEEP);
  };
  SHOW.scales = function (g, t) {
    var q = part(t, [0.5, 0.9, 0.9, 1.7, 1.1, 1.7]), a = [[], ['S'], ['S', 'G'], ['S', 'G', 'G'], ['S', 'S'], ['S', 'S', 'S']][q[0]], w = { S: 3, G: 2, F: 1 }, n = 0, over, ti; a.forEach(function (k) { n += w[k]; }); over = n > 7; ti = over ? ease(q[1] * 3) : 0; var dy = n * 1.6;
    rect(g, 45, 10, 3, 50, INK); rect(g, 34, 60, 25, 3, INK); D.line(g, 20, 14 + dy, 74, 26 - dy, INK, 2); D.line(g, 20, 14 + dy, 10, 32 + dy, DEEP); D.line(g, 20, 14 + dy, 32, 32 + dy, DEEP); D.poly(g, [6, 32 + dy + ti * 6, 36, 32 + dy - ti * 6, 29, 39 + dy, 13, 39 + dy], INK);
    a.forEach(function (k, i) { var u = i === a.length - 1 ? ease(q[1] * 3) : 1; if (over) sign(g, k, 14 + i * 7 - ti * (10 - i * 4), 24 + dy + ti * 20 - i * 3, 12); else sign(g, k, 14 + i * 9, mix(6, 27 + dy - (i > 0 ? 1 : 0), u), 12); });
    S.big(g, String(n), 98, 8, 22, n === 7 ? RED : INK, { align: 'center', dry: 0 }); word(g, 'OF 7', 98, 36, DEEP); if (n === 7) yes(g, 128, 20, RED); if (over) no(g, 128, 20); [['S', 3], ['G', 2], ['F', 1]].forEach(function (k, i) { sign(g, k[0], 88 + i * 23, 55, 11); word(g, String(k[1]), 98 + i * 23, 52); });
  };
  SHOW.quarry = function (g, t) {
    var q = part(t, [0.9, 0.9, 0.9, 0.8, 1.2]), n = M.min(3, q[0] + (q[0] < 3 && q[1] > 0.4 ? 1 : 0)), drop = q[0] === 4 ? ease(q[1] * 3.4) : 0, i; rect(g, 58, 2, 92, 3, INK); floor(g, 58, 56, 92);
    for (i = 0; i < n * 2; i++) D.poly(g, [0, 5, 3, 0, 9, 1, 11, 6, 8, 10, 2, 9].map(function (v, j) { return j % 2 ? v + mix(6 + i % 2 * 5, 44 + i % 2 * 2, drop) : v + 104 + i % 3 * 11 + (i > 2 ? 4 : 0); }), i % 2 ? DEEP : INK);
    man(g, 76, 56, { me: true, lean: q[1] < 0.5 ? 1 : 0, sword: 'F' }); man(g, 122, 56, drop > 0.5 ? { fall: 1 } : {}); if (drop > 0.8 && q[1] < 0.6) rays(g, 122, 44, 14, 9, RED, q[1]);
    if (q[0] < 3) { sign(g, ['S', 'F', 'S'][q[0]], 26, 22, 24); word(g, 'LOOSENS', 28, 42, DEEP); } else { sign(g, 'G', 26, 22, 24, RED); word(g, 'DROPS THEM', 28, 42, RED); }
  };
  SHOW.oath = function (g, t) {
    var q = part(t, [1.2, 0.6, 0.6, 0.6, 0.6, 0.6, 1.6]), land = [1, 0, 1, 0, 0], n = 0, i, x; word(g, 'YOU SWEAR', 30, 4, DEEP); S.big(g, '2', 30, 16, 24, INK, { align: 'center', dry: 0 }); if (q[0] === 0 && q[1] < 0.6) box(g, 14, 12, 32, 34, RED);
    for (i = 0; i < 5; i++) { x = 70 + i * 17; box(g, x, 10, 14, 16, DEEP); if (q[0] > i) { if (land[i]) { n++; rect(g, x + 2, 12, 10, 12, INK); } else D.line(g, x + 3, 22, x + 11, 13, SOFT, 2); } } word(g, n + ' LANDED', 111, 32, n === 2 ? RED : INK); if (q[0] > 2 && q[0] < 6 && !land[q[0] - 1]) word(g, 'ONLY TURNED', 111, 44, DEEP);
    if (q[0] === 6) { yes(g, 30, 52, RED); word(g, 'KEPT: HE BLEEDS', 111, 44, RED); for (i = 0; i < 3; i++) rect(g, 100 + i * 11, 54 + (t * 14 + i * 5) % 9, 2, 4, RED); }
  };

  // ------------------------------------------------------------------ the way through the fortress
  function door(g, x, y, on, k) { var c = on ? INK : SOFT, i; for (i = 0; i < 12; i++) { var w = 13 * M.sqrt(1 - i * i / 170); rect(g, x - w, y - 24 - i, w * 2, 1, c); } rect(g, x - 13, y - 24, 26, 24, c); rect(g, x - 10, y - 22, 20, 22, on ? S.BONE : S.ASH); if (k) k(x, y - 11); }
  // Two doors stand as they stand on the map: left the upper one, right the lower one
  SHOW.doors = function (g, t) {
    var q = part(t, [1.2, 1.6, 1.2, 1.6]), left = q[0] < 2, go = q[0] % 2, u = go ? ease(q[1]) : 0; door(g, 34, 40, left && go, function (a, b) { D.disc(g, a, b, 6, RED); }); door(g, 122, 40, !left && go, function (a, b) { D.poly(g, [a - 5, b + 5, a, b - 7, a + 5, b + 5], INK); });
    D.line(g, 68, 54, 48, 42, SOFT); D.line(g, 88, 54, 108, 42, SOFT); S.you(g, mix(78, left ? 38 : 118, u), mix(62, 40, u), go ? M.floor(t * 8) : 0);
  };
  SHOW.thing = function (g, t) {
    var q = part(t, [1.4, 0.8, 1.5]), x = q[0] ? 78 : mix(16, 78, ease(q[1])); floor(g, 6, 56, 144, SOFT); if (q[0] < 2) door(g, 78, 56, true); if (!q[0]) thing(g, 'bread', 78, 48); if (q[0] < 2) S.you(g, x, 56, q[0] ? 0 : M.floor(t * 8)); if (q[0] === 1) thing(g, 'bread', 78, mix(48, 34, ease(q[1])));
    if (q[0] === 2) { man(g, 74, 56, { me: true, sword: 'F' }); man(g, 114, 56, {}); thing(g, 'bread', 40, 34); word(g, 'YOURS', 40, 44, RED); }
  };
  SHOW.his = function (g, t) {
    var q = part(t, [1.6, 1.8]), u = q[0] ? ease(q[1] * 2) : ease(q[1]), f = M.floor(t * 8); floor(g, 6, 40, 144, SOFT); door(g, 46, 40, true, q[0] ? null : function (a, b) { thing(g, 'bread', a, b); }); door(g, 110, 40, true, q[0] ? null : function (a, b) { thing(g, 'whet', a, b); });
    S.you(g, q[0] ? mix(46, 20, u) : mix(12, 46, u), 40, f); S.him(g, q[0] ? mix(110, 136, u) : mix(144, 110, u), 40, true); if (q[0] && q[1] > 0.4) { thing(g, 'bread', 20, 48); word(g, 'YOURS', 20, 55); thing(g, 'whet', 136, 48); word(g, 'HIS', 136, 55, RED); }
  };
  SHOW.danger = function (g, t) {
    var n = M.floor(t / 0.9) % 5, i, y; for (i = 0; i < 5; i++) { y = 1 + i * 13; rect(g, 14, y + 11, 62, 1, SOFT); if (i === n) rect(g, 8, y + 2, 3, 8, RED); cuts(g, 20, y + 2, i + 1, i === n ? RED : INK); thing(g, 'bread', 58, y + 6); if (i) thing(g, 'bread', 70, y + 6); }
    word(g, 'EASY', 104, 2, DEEP); arrow(g, 104, 13, 104, 50); word(g, 'HARD', 104, 55); man(g, 138, 62, { sword: n > 2 ? 'S' : null }); for (i = 0; i <= n; i++) rect(g, 124 + i * 6, 6, 4, 9, RED);
  };
  SHOW.floor = function (g, t) {
    var q = part(t, [0.8, 0.8, 1.2, 0.8, 0.8, 1.2]), sink = q[0] < 3, n = q[0] % 3, u = n === 2 ? ease(q[1] * 1.6) : 0, y = 34 + (sink ? 20 : -20) * u, i; for (i = 0; i < 3; i++) { rect(g, 92, 16 + i * 20, 20, 1, SOFT); rect(g, 136, 16 + i * 20, 16, 1, SOFT); } S.you(g, 124, y + 1); floor(g, 112, y + 1, 24); if (n === 1 && sink) { D.line(g, 122, 35, 126, 41, RED, 2); D.line(g, 126, 41, 121, 46, RED, 2); }
    for (i = 0; i < 2; i++) { box(g, 6 + i * 36, 8, 33, 30, SOFT); if (n >= i) { if (sink) man(g, 11 + i * 36, 36, { fall: 1 }); else man(g, 22 + i * 36, 36, {}); } } word(g, sink ? 'BREAK, BREAK' : 'LET UP, LET UP', 40, 44, sink ? RED : INK); if (n === 2) word(g, sink ? 'YOU SINK' : 'YOU RISE', 40, 55, sink ? RED : INK); arrow(g, 86, sink ? 24 : 44, 86, sink ? 44 : 24, n === 2 ? RED : SOFT);
  };
  SHOW.stays = function (g, t) {
    var q = part(t, [1, 1, 1, 1, 1.2]), i, x = 40 + q[0] * 24; word(g, 'FIGHTS', 14, 4, DEEP, 'left'); for (i = 0; i < 4; i++) { word(g, String(i + 1), 64 + i * 24, 4, q[0] === i ? RED : DEEP); rect(g, 52 + i * 24, 14, 1, 48, SOFT); }
    thing(g, 'bread', 20, 26); for (i = 0; i < 4; i++) if (q[0] >= i) { if (i < 2) yes(g, 64 + i * 24, 26); else no(g, 64 + i * 24, 26, SOFT); } rect(g, 6, 38, 144, 1, SOFT); thing(g, 'whet', 14, 50); cuts(g, 25, 47, 3, RED); for (i = 0; i < 4; i++) if (q[0] >= i) yes(g, 64 + i * 24, 50, RED);
  };
  SHOW.past = function (g, t) {
    var q = part(t, [2, 1.6]), u = q[0] ? 1 : ease(q[1]); door(g, 66, 40, true); cuts(g, 56, 24, 4, RED); floor(g, 4, 61, 148, SOFT); S.you(g, mix(12, 104, u), 61, q[0] ? 0 : M.floor(t * 8)); if (!q[0]) { thing(g, 'bread', 66, 36); S.him(g, 142, 61); } else { S.him(g, 142, 61); thing(g, 'bread', 134, 36); thing(g, 'whet', 148, 36); word(g, 'HIS', 141, 24, RED); no(g, 104, 36); word(g, 'NO FIGHT', 104, 24, DEEP); }
  };
  SHOW.night = function (g, t) {
    var n = M.floor(t / 0.6) % 9, i; D.line(g, 8, 44, 128, 44, SOFT); for (i = 0; i < 6; i++) { D.disc(g, 12 + i * 18, 44, 5, i <= n ? INK : SOFT); if (i > n) D.disc(g, 12 + i * 18, 44, 4, WHITE); } S.you(g, 12 + M.min(n, 6) * 18, 36, n < 6 ? M.floor(t * 8) : 0); rect(g, 126, 8, 24, 44, INK); rect(g, 129, 12, 18, 40, n > 5 ? RED : DEEP); S.him(g, 138, 51); word(g, 'SIX ROOMS', 58, 54, DEEP); word(g, 'HIM', 138, 55, RED);
  };

  // ------------------------------------------------------------------ what you did to him comes back
  SHOW.broke = function (g, t) {
    var q = part(t, [1.4, 1.8]), i; if (!q[0]) { man(g, 60, 50, { me: true, lean: 0.6, sword: 'S' }); man(g, 92, 50, { fall: 1 }); floor(g, 30, 50, 92, SOFT); word(g, 'YOU BROKE HIM', 78, 2, RED); } else { word(g, 'YOU', 26, 4, DEEP); for (i = 0; i < 6; i++) rect(g, 8 + i * 7, 16, 5, 9, i < 4 ? INK : RED); word(g, '+5', 26, 30, RED); rect(g, 58, 6, 1, 52, SOFT); word(g, 'IF YOU ARE LOW', 109, 2, DEEP); man(g, 84, 56, { me: true, low: 1 }); man(g, 112, 56, { lean: 1.4, sword: 'F' }); rays(g, 95, 42, 4, 9, RED, q[1] * 3 % 1 * 2); }
  };
  SHOW.letup = function (g, t) {
    var q = part(t, [1.4, 2]), i; if (!q[0]) { man(g, 60, 50, { me: true }); man(g, 92, 50, { fall: 1 - ease(q[1] * 1.6) }); floor(g, 30, 50, 92, SOFT); word(g, 'YOU LET HIM UP', 78, 2); } else { word(g, 'HIS SWORD LIES', 78, 2, DEEP); for (i = 0; i < 4; i++) { him(g, 22 + i * 38, 44, 'G', 1, { sword: i === 1 || i === 3 ? 'S' : 'G' }); if (i === 1) { D.line(g, 48, 12, 72, 52, INK, 2); D.line(g, 72, 12, 48, 52, INK, 2); } } word(g, 'HALF AS OFTEN', 78, 54, RED); }
  };
  SHOW.betray = function (g, t) {
    var q = part(t, [1.4, 0.8, 1.2]), i; if (!q[0]) { man(g, 66, 50, { me: true, lean: 1.4, sword: 'F' }); man(g, 88, 50, { lean: -1 }); flash(g, 80, 34, q[1]); floor(g, 30, 50, 92, SOFT); word(g, 'YOU BETRAYED HIM', 78, 2, RED); } else { word(g, 'HE IS HURT', 38, 2, DEEP); for (i = 0; i < 6; i++) if (i < 4) rect(g, 18 + i * 7, 16, 5, 9, INK); else box(g, 18 + i * 7, 16, 5, 9, SOFT); him(g, 38, 60, null, 0); word(g, 'HIPS CHANGE', 118, 2, DEEP); him(g, 118, 50, q[0] === 1 ? 'S' : 'G', q[0] === 1 ? ease(q[1] * 2) : 1, { sword: null }); floor(g, 92, 50, 50, SOFT); sign(g, 'S', 98, 28, 13, q[0] === 1 ? INK : SOFT); if (q[0] === 2) { no(g, 98, 28); sign(g, 'G', 142, 28, 13, RED); } }
  };
  SHOW.were = function (g, t) { var q = part(t, [2.2, 1.4]), u = q[0] ? 1 : ease(q[1]); man(g, 34, 56, { me: true, lean: 0.6, sword: 'F' }); man(g, 122, 56, { lean: 0.6 * u, sword: 'F' }); arrow(g, 56, 40, 56 + 44 * u, 40, RED); D.poly(g, [64, 16, 78, 7, 92, 16, 78, 25], INK); D.disc(g, 78, 16, 6, WHITE); D.disc(g, 78 + M.sin(t * 2) * 2, 16, 3, RED); word(g, 'LAST NIGHT', 34, 6, DEEP); word(g, 'TONIGHT', 122, 6, DEEP); };

  // ------------------------------------------------------------------ the Hunt
  function road(g, n, of, x, y) { for (var i = 0; i < of; i++) if (i < n) rect(g, x + i * 9, y, 7, 4, INK); else box(g, x + i * 9, y, 7, 4, SOFT); }
  SHOW.road = function (g, t) {
    var q = part(t, [0.7, 0.7, 0.7, 1.4, 0.9, 0.9, 1.3]), l = ['S', 'F', 'G'], i, late = q[0] > 3, r = late ? 6 - (q[0] - 3) * 2 : 6; word(g, 'ROAD', 4, 1, DEEP, 'left'); road(g, r, 6, 32, 2); man(g, late ? 40 - (q[0] - 4) * 9 : 48, 58, { me: true, lean: -0.4, sword: 'G' });
    him(g, late ? 66 - (q[0] - 4) * 9 : 80, 58, l[q[0] % 3], q[0] === 3 ? 0 : ease(q[1] * 2), { blades: q[0] === 3 ? 2 : 3 }); if (!late) { for (i = 0; i < 3; i++) { sign(g, BEAT[l[i]], 112 + i * 17, 24, 14, i < q[0] || q[0] === 3 ? INK : SOFT); if (i < q[0]) yes(g, 112 + i * 17, 38, RED); } if (q[0] === 3) { D.line(g, 100, 58, 100 + 16 * ease(q[1] * 2), 58 - 18 * M.sin(cl(q[1] * 1.6) * 3.14), INK, 3); word(g, 'SWORD OUT', 128, 52, RED); } } else { word(g, q[0] === 6 ? 'HE HAS YOU' : 'TOO LATE', 122, 24, q[0] === 6 ? RED : INK); arrow(g, 134, 42, 108, 42, RED); }
  };
  SHOW.city = function (g, t) { var n = M.floor(t / 0.5) % 7, l = ['S', 'F', 'G', 'S', 'G'], i, x = 56 - n * 4; man(g, x, 60, { me: true, lean: -0.6, sword: 'G' }); him(g, x + 28, 60, l[M.min(4, n)], 1, { blades: 3 }); for (i = 0; i < 5; i++) sign(g, BEAT[l[i]], 40 + i * 20, 12, 15, i < n ? INK : SOFT); arrow(g, 140, 46, 112, 46, SOFT); word(g, 'NO PAUSE', 126, 54, RED); };
  SHOW.hands = function (g, t) { var q = part(t, [1.3, 1.3, 1.3]), k = ['S', 'G', 'F'][q[0]], i, a; him(g, 44, 54, k, ease(q[1] * 2.5), { bare: true }); floor(g, 14, 54, 62, SOFT); for (i = 0; i < 40; i++) { a = i / 40 * 6.28; rect(g, 44 - (LEAN[k].lean || 0) * 5 * ease(q[1] * 2.5) + M.cos(a) * 13, 43 + M.sin(a) * 9, 2, 2, RED); } arrow(g, 80, 36, 98, 36); word(g, 'YOU', 122, 8, DEEP); sign(g, BEAT[k], 122, 36, 26); };
  SHOW.dark = function (g, t) {
    var q = part(t, [1.4, 1.4, 1.4]), i, u = q[1]; rect(g, 2, 0, 152, 34, INK); ['F', 'G', 'S'].forEach(function (k, j) { var x = 32 + j * 46, on = q[0] === j; if (on && u < 0.8) { rays(g, x, 27, 2, 7, RED, u * 2); rect(g, x - 4, 28, 8, 2, WHITE); } else rect(g, x - 3, 28, 6, 1, DEEP); word(g, ['FRONT', 'UNDER', 'BEHIND'][j], x, 38, on ? RED : DEEP); sign(g, k, x - 9, 56, 13, on ? INK : SOFT); arrow(g, x - 1, 56, x + 5, 56, SOFT); sign(g, BEAT[k], x + 13, 56, 13, on ? RED : SOFT); }); rect(g, 77, 6, 4, 5, WHITE); rect(g, 77, 8, 1, 1, INK);
  };
  SHOW.turn = function (g, t) {
    var q = part(t, [0.8, 0.8, 0.8, 1.2, 1.2]), at = [84, 92, 100, 108, 76, 76], x = mix(at[q[0]], q[0] === 4 ? 84 : at[q[0] + 1], ease(q[1] * 2.4)), miss = q[0] === 3; floor(g, 6, 52, 144); rect(g, 6, 44, 2, 10, INK); rect(g, 148, 44, 2, 10, RED); man(g, x - 13, 52, { me: true, lean: miss ? -1 : 1, sword: 'F' }); man(g, x + 13, 52, { lean: miss ? 1.2 : -1 }); word(g, miss ? 'MISSED' : 'TURNED', x, 4, miss ? RED : INK); if (miss) arrow(g, x + 26, 16, x - 26, 16, RED); else arrow(g, x - 6, 16, x + 8, 16);
    word(g, 'YOURS', 20, 57, DEEP); word(g, 'HIS END', 132, 57, RED);
  };

  // ------------------------------------------------------------------ which card has which
  var HEAD = { 'THREE BLOWS': 'blows', 'HIS BODY': 'body', 'HIS HIPS': 'lie', 'THE MOMENT': 'when', 'THE NAVE': 'nave', 'THE KILN': 'kiln', 'THE BELL TOWER': 'bell', 'THE BLOOD MOON': 'moon', 'THE ICEHOUSE': 'ice', 'THE WEIGH HOUSE': 'scales', 'THE QUARRY': 'quarry', 'THE OATH HALL': 'oath', 'TWO DOORS': 'doors', 'SOMETHING LIES IN THERE': 'thing', 'HE TAKES THE OTHER DOOR': 'his', 'DANGER, 1 TO 5': 'danger', DANGER: 'danger', 'YOUR DEEDS MOVE THE FLOOR': 'floor', 'THE FLOOR': 'floor', 'HIGH OR LOW': 'floor', 'WHAT YOU KEEP': 'stays', 'THE WAY PAST': 'past', 'SLIP PAST?': 'past', 'THE NIGHT': 'night', 'THIS IS WHO YOU WERE': 'were', 'THE ROAD': 'road', 'THE CITY': 'city', 'BARE HANDS': 'hands', 'THE DARK': 'dark', 'THE HUNT TURNS': 'turn' };
  // the rooms' and the Hunt's pictures show the fight that is read from his body
  var READ = /^(body|lie|when|kiln|bell|scales|oath|broke|letup|betray|were|road|city|hands|dark|turn)$/;
  A.of = function (l) { var id = l && (HEAD[l[0]] || l[0] === 'WHAT YOU DID COMES BACK' && (/^YOU BROKE/.test(l[1]) ? 'broke' : /^YOU LET/.test(l[1]) ? 'letup' : /^YOU BETR/.test(l[1]) ? 'betray' : null)); return id && (R.NightWatch.on || !READ.test(id)) ? id : null; };
  A.all = Object.keys(SHOW);
  A.draw = function (g, id, x, y, t) { if (!SHOW[id]) return; g.save(); g.translate(M.round(x - 78), M.round(y)); g.beginPath(); g.rect(0, -2, 156, 68); g.clip(); SHOW[id](g, t === undefined ? R.Engine.real || 0 : t); g.restore(); };
  A.pic = function (l) { var id = A.of(l); return id ? function (g, x, y) { A.draw(g, id, x, y); } : null; };
  var card = U.card; U.card = function (g, l, o) { if (!(o && (o.pic || o.still)) && A.of(l)) o = Object.assign({}, o, { pic: A.pic(l) }); card(g, l, o); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
