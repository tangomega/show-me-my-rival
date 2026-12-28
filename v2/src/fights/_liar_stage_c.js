// SHOW ME MY RIVAL 2.0 - the liar's rooms V and VI (see the head of _liar_stage.js for what a room is).
//   V  the house. The scenery is gone and you see the seats. What you fight is a board on a stick: one stiff cut-out with one arm
//      on a nail, and the stick goes through a slot in the stage and down to your thumbs. The seats fill with you. He sits among them.
//   VI your own button, from the front. Somebody's whole head looks through the hole he shot; the small one below does what it does.
// The board and everything flat is drawn again from the body's own shapes, so every move of the library keeps its contact.
(function (R) {
  'use strict';
  var LS = R.LiarStage, M = Math, DEG = M.PI / 180, FAR = 4000;
  if (!LS || !LS.room) return;
  function cp(p, o) { var q = {}, k; for (k in p) q[k] = p[k]; for (k in o) q[k] = o[k]; return q; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function hits(S) { return S.hits.p + S.hits.r; }
  function resting(dr) { return !dr.k && !dr.raw && !(dr.fx && (dr.fx.hit || dr.fx.inv)); }
  // a shape cut by the line through (x, y); keeps the side that (nx, ny) points to
  function cut(p, x, y, nx, ny) {
    var o = [], n = p.length, i, a, b, ax, ay, bx, by;
    for (i = 0; i < n; i += 2) {
      ax = p[i]; ay = p[i + 1]; bx = p[(i + 2) % n]; by = p[(i + 3) % n]; a = (ax - x) * nx + (ay - y) * ny; b = (bx - x) * nx + (by - y) * ny;
      if (a >= 0) o.push(ax, ay); if ((a >= 0) !== (b >= 0)) o.push(ax + (bx - ax) * a / (a - b), ay + (by - ay) * a / (a - b));
    }
    return o;
  }
  // a body's shapes once more. col: colour by colour. f(x, y) -> [x, y]. keep(p) -> a changed outline. flat: no blade
  function put(D, z, shapes, col, f, keep, flat) {
    var i, j, s, q, a, th = M.max(2, M.round(2.1 * z));
    for (i = 0; i < shapes.length; i++) {
      s = shapes[i]; q = [];
      for (j = 0; j < s.p.length; j += 2) { a = f ? f(s.p[j], s.p[j + 1]) : [s.p[j], s.p[j + 1]]; q.push(a[0], a[1]); }
      if (s.k === 'blade' || s.k === 'hilt') { if (flat) continue; if (s.k === 'blade') D.line(q[0], q[1], q[2], q[3], (th + 2) / z, 'edge'); D.line(q[0], q[1], q[2], q[3], (s.k === 'blade' ? th : th + 2) / z, s.k === 'blade' ? 'blade' : col(s.c)); continue; }
      if (s.k === 'smear') { if (!flat) for (j = 0; j < q.length; j += 2) D.line(q[j], q[j + 1], q[(j + 2) % q.length], q[(j + 3) % q.length], 3 / z, 'edge'); continue; }
      if (s.c === 'blade' && flat) continue;
      if (keep) q = keep(q); if (q.length > 5) D.poly(q, col(s.c));
    }
  }
  function lift(p, dy) { var y = p.y === undefined ? 46 : p.y, q = cp(p, { y: y + dy }); if (dy) ['lf', 'lb'].forEach(function (k) { var v = p[k] || [k === 'lf' ? 12 : -12, 0]; if (!v[2]) q[k] = [v[0], v[1] + 1.5 - y, 1]; }); return q; }
  function plain(c) { return c; }
  function white(c) { return c === 'mask' ? 'ink' : c === 'blade' || c === 'edge' ? c : 'blade'; }
  function shift(o, dy) { for (var k in o) if (o[k] && o[k].length === 2 && typeof o[k][0] === 'number') o[k] = [o[k][0], o[k][1] + dy]; for (k = 0; k < o.length; k++) o[k].p = o[k].p.map(function (v, i) { return i % 2 ? v + dy : v; }); }
  function limb(d, x0, y0, x1, y1, r, c) { var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l * r, ny = dx / l * r; d.poly([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], c); d.disc(x1, y1, r, c); d.disc(x0, y0, r, c); }

  // ================================================================ V: the house
  var ROWS = [[74,37,3,1.12],[108,33,4,1],[138,30,4,0.88],[165,27,5,0.76]];
  var HIS = [[3,-4],[3,3],[2,-3],[2,2],[1,3],[1,-3],[0,-3],[0,3]];      // where he sits: never pointed at, never further away
  function seatX(r, c) { return c * ROWS[r][1] + (r % 2 ? 9 : 0) - (r === 2 ? 5 : 0); }
  // how full it is, 0..36, and how many of them hold one
  function fill(S) { return S.mem.full !== undefined ? S.mem.full : M.min(36, 2 + S.turn * 1.5 + S.thrown * 0.8 + hits(S) * 2.2); }
  function hisSeat(S) { return S.mem.seat || HIS[M.min(HIS.length - 1, M.floor(S.turn * 0.45 + hits(S) * 0.5 + S.t / 40))]; }
  function screen(d, x, y, w, h, near) {
    d.box(x - w / 2 - 1.5, y - 1.5, w + 3, h + 3, 'ink'); d.box(x - w / 2, y, w, h, 'mask');
    if (!near) { d.box(x - w * 0.3, y + h * 0.34, w * 0.18, h * 0.3, 'ink'); d.box(x + w * 0.12, y + h * 0.34, w * 0.18, h * 0.3, 'cSeat'); d.box(x - w / 2, y + h * 0.26, w, h * 0.08, 'ink'); return; }
    d.box(x - w / 2, y + h * 0.42, w, h * 0.58, 'cRail'); d.box(x - w / 2, y, w, h * 0.46, 'ink');      // near: this same stage, and under it three buttons
    d.box(x - w * 0.24, y + h * 0.46, w * 0.08, h * 0.16, 'ink'); d.box(x + w * 0.16, y + h * 0.46, w * 0.08, h * 0.16, 'mask');
    for (var i = 0; i < 3; i++) d.box(x - w * 0.46 + i * w * 0.32, y + h * 0.06, w * 0.28, h * 0.24, 'cFace');
    d.disc(x, y + h * 0.18, w * 0.05, 'ink');
  }
  // one of you in a seat. o: { hold, lean, clap, lit, up }
  function you(d, x, y, s, o) {
    var c = 'cYou', l = o.lean || 0, u = o.up || 0; y += u;
    d.poly([x - 11 * s, y - 8 - u - (o.big ? 13 : 0), x + 11 * s, y - 8 - u - (o.big ? 13 : 0), x + 9 * s, y + 12 * s, x + 4 * s, y + 17 * s - l, x - 4 * s, y + 17 * s - l, x - 9 * s, y + 12 * s], c);
    d.poly([x - 7.5 * s, y + 14 * s - l, x + 7.5 * s, y + 14 * s - l, x + 4 * s, y + 18 * s - l, x - 4 * s, y + 18 * s - l], 'cMan');
    d.disc(x, y + 22 * s - l, 6.6 * s, c); d.poly([x - 6 * s, y + 24 * s - l, x + 4 * s, y + 27 * s - l, x + 9 * s, y + 34 * s - l], c);
    if (o.hold) { d.disc(x, y + 20.6 * s - l, 4 * s, o.lit ? 'mask' : 'cMan'); d.disc(x, y + 22.6 * s - l, 4 * s, 'ink'); if (o.big) { screen(d, x, y - 1 - l * 0.4, 10 * s, 14 * s, o.near); d.disc(x - 6 * s, y + 2 - l * 0.4, 2.6 * s, c); d.disc(x + 6 * s, y + 2 - l * 0.4, 2.6 * s, c); if (o.lit) d.disc(x + 4 * s, y + 3 - l * 0.4, 2.4 * s, c); } else d.box(x - 3 * s, y + 1 - l * 0.4, 6 * s, 9 * s, 'mask'); }
    else { d.disc(x, y + 21 * s - l, 3.8 * s, 'ink'); if (o.clap) { d.box(x - (o.clap > 1 ? 7 : 2.4) * s, y + 5 * s, 3 * s, 6 * s, 'cMan'); d.box(x + (o.clap > 1 ? 4 : 0) * s, y + 5 * s, 3 * s, 6 * s, 'cMan'); } }
  }
  function him(d, x, y, s, up, torn) {                      // the real one: sits straight, looks at the stage, does nothing
    var w = up ? 'blade' : 'cHim'; y += up;
    d.poly([x - 9 * s, y - 8 - up, x + 9 * s, y - 8 - up, x + 7 * s, y + 13 * s, x + 3 * s, y + 18 * s, x - 3 * s, y + 18 * s, x - 7 * s, y + 13 * s], w);
    d.poly([x + 7 * s, y + 13 * s, x + 6 * s, y + 6 * s, x + 14 * s, y + 13 * s], w); d.poly([x - 7 * s, y + 13 * s, x - 6 * s, y + 6 * s, x - 14 * s, y + 13 * s], w);
    d.disc(x, y + 23 * s, 6.4 * s, w); d.poly([x - 3.6 * s, y + 27 * s, x + 3.6 * s, y + 27 * s, x + 4.4 * s, y + 23.5 * s, x, y + 17.4 * s, x - 4.4 * s, y + 23.5 * s], 'ink');
    if (torn) d.poly([x - 9 * s, y + 13 * s, x - 7 * s, y + 15 * s, x + 9 * s, y + 1 * s, x + 7 * s, y - 2 * s], 'ink');
  }
  function house(d, S, near) {
    var m = S.mem, n = fill(S), H = hisSeat(S), r, c, x, y, s, i, R0, occ, hold, on = S.pick, a = S.t - S.pickT, hs = S.hit ? S.t - S.hit.t : 9, late = n > 27, o, b = M.floor(S.t * 1.6);
    d.fill(late ? 'cDark' : 'cSeat'); d.box(-400, 197, 800, 200, 'cDark');
    for (r = 3; r >= 0; r--) {
      R0 = ROWS[r]; y = R0[0]; s = R0[3];
      for (c = -R0[2]; c <= R0[2]; c++) {
        x = seatX(r, c); i = (r * 11 + c + 5) * 23 % 41; if (i >= 36) i -= 9;
        d.box(x - 13 * s, y - 8, 26 * s, 24 * s, late ? 'cDark' : 'cRail'); d.box(x - 13 * s, y + 13 * s, 26 * s, 4 * s, late ? 'cSeat' : 'cTrim');
        if (!m.empty && r === H[0] && c === H[1] && !m.away) { him(d, x, y, s, m.up || 0, m.torn); continue; }
        occ = (r === 0 && c === 0) || i < n; if (!occ || (m.empty && !(r === 0 && c === 0 && m.empty > 1))) continue;
        o = { hold: (r === 0 && c === 0) || i < (n - 14) * 1.7, lean: (b + i * 7) % 13 === 0 ? 1.4 : 0 };
        if (r === 0 && c === 0) { o.big = true; o.near = near; o.lean = M.floor(S.t * 0.8) % 2 ? 1.4 : 0; }
        if (on && o.hold) { o.lean = a > 0.07 ? 5 : 2.5; o.lit = true; }                       // your thumb goes down, and every one of them leans in
        if (hs < 1.3 && !o.hold) o.clap = (M.floor(S.t * 7) + i) % 2 + 1;
        if (hs < 0.3) o.up = S.hit.who === 'r' ? 4 : -3;
        you(d, x, o.big ? y + 13 : y, o.big ? 1.3 : s, o);
      }
      d.box(-400, y - 12, 800, 6, late ? 'cSeat' : 'cRail');
    }
    d.box(-400, 0, 800, 68, 'cRail'); d.box(-400, 64, 800, 4, 'cTrim');
    if (m.cur) { d.box(-400, 240 - 240 * m.cur, 800, 300, 'raw3'); for (i = -3; i < 4; i++) d.box(i * 58 - 4, 240 - 240 * m.cur, 7, 300, 'raw2'); d.box(-400, 240 - 240 * m.cur, 800, 8, 'raw2'); }      // the back of the scenery goes up
    boards(d);
  }
  function boards(d) { d.box(-400, -300, 800, 300, 'ink'); d.box(-400, -15, 800, 15, 'cTrim'); d.box(-400, -10, 800, 3.4, 'ink'); }      // the stage, and the slot along it

  // stiff as a board: the hip, the lean and the weapon arm are the move's, all the rest was sawn out once
  function stiff(p) {
    var t = p.t === undefined ? 84 : p.t, r = t - 86, q = cp(p, { t: 86, tw: 0.35, h: 4, r: r + (p.r || 0), lf: [13,-43,1], lb: [-12,-43,1], c: -104, cl: 0.95 });
    q.af = [(p.af || [-60,10])[0] - r, (p.af || [-60,10])[1] - r]; if (p.b !== null && p.b !== undefined) q.b = p.b - r;
    if (p.b2 !== null && p.b2 !== undefined) { q.b2 = p.b2 - r; if (p.ab && p.ab !== 'grip') q.ab = [p.ab[0] - r, p.ab[1] - r]; } else q.ab = [-138,-96];
    return q;
  }
  var SPIN = [0.55,0.1,-0.5,-1,-1,-1,-1,-0.5,0.1,0.55,0.9];
  function turned(S) { if (S.mem.w !== undefined) return S.mem.w; if (!S.hit || S.hit.who !== 'r') return 1; var j = M.floor((S.t - S.hit.t) * 12); return j >= 0 && j < SPIN.length ? SPIN[j] : 1; }
  function pose5(dr, S) {
    var m = S.mem, w = turned(S), he = dr.he, y = m.lift || 0; m.front = dr.front;
    if (!m.real) he = stiff(he);
    if (resting(dr)) {                                      // your thumb is under the stick: it goes up with it, and he shakes on it
      y += (S.pick ? 4 + (M.floor(S.t * 12) % 2) * 1.5 : M.floor(S.t * 1.2) % 2 ? 1 : 0); he = cp(he, { r: (he.r || 0) + [0,1,0,-1][M.floor(S.t * 1.4) % 4] * (1 + hits(S) * 0.35) });
    }
    m.rest = !m.real && !m.hole && w === 1 && resting(dr) && M.floor(S.t * 12) % 60 === 5; m.off = m.away2 || !(m.real || m.rest) ? FAR : 0; return cp(dr, { he: lift(he, y + m.off) });
  }
  // the shapes sorted: what is painted on the board, the arm that turns, and the board itself, sawn straight round the figure
  function sawn(h) {
    var B = [], P = [], L = [], U = [], i, j, r = 0, c, n, q; for (i = 0; i < h.length; i++) (h[i].k === 'poly' && h[i].c !== 'blade' && h[i].c !== 'edge' ? B : L).push(h[i]);
    while (B[r] && B[r].c !== 'red') r++; q = B.splice(-2); B = B.filter(function (s, i) { return s.c !== 'red' && (i < r - 3 || i >= r); });      // the copy has no spines and no sash. Somebody was in a hurry
    B.forEach(function (s) { for (j = 0; j < s.p.length; j += 2) P.push([s.p[j], s.p[j + 1]]); }); P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function side(o, p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); }
    c = []; for (i = 0; i < P.length; i++) side(c, P[i]); for (n = c.length, i = P.length - 1; i >= 0; i--) side(U, P[i]);
    return { fig: B, arm: q.concat(L), hull: c.concat(U.slice(1, -1)) };
  }
  function over5(D, o, S) {
    var m = S.mem, z = o.cam.z, w = turned(S), h = o.he, i, U, hip, bk = w < 0, A = 1 / z, n = S.hits.r, X, cx = h.chest[0], cy, sh;
    if (m.off) shift(h, -m.off);
    if (m.rest && D.px()[M.round(D.Y(h.chest[1])) * D.W + M.round(D.X(cx))] === D.pal.ink) m.hole = true;      // your shot stays in the board: looked for now and then, the stage keeps it to itself
    if (m.away2) { boards(D); return; }
    if (m.real) { if (m.lift) { boards(D); put(D, z, o.you, plain); } return; }
    cy = h.chest[1]; U = [-(h.side[0] + h.back[0] - 2 * cx) / 10, -(h.side[1] + h.back[1] - 2 * cy) / 10]; hip = [cx - 20 * U[0], cy - 20 * U[1]]; X = sawn(h); sh = [hip[0] + U[0] * 27 - 1, hip[1] + U[1] * 27];
    function T(x, y) { return [hip[0] + (x - hip[0]) * w, y]; }
    function board(mv, keep, arm) {                         // its dark side, its face, what is painted on it, and the arm on its nail
      function hull(k, dx, c) { var q = []; X.hull.forEach(function (p) { var a = p[0] - hip[0], b = p[1] - hip[1] - 4, l = M.sqrt(a * a + b * b) || 1; q.push(p[0] + a / l * k * A, p[1] + b / l * k * A); }); if (keep) q = keep(q); if (q.length > 5) D.poly(trans(q, mv, dx * A), c); }
      for (i = 5; i >= 0; i--) hull(4, i, 'ink'); for (i = 4; i > 0; i--) hull(3, i, 'raw2'); hull(3, 0, bk ? 'cWood2' : 'cWood');
      if (!bk) put(D, z, X.fig, white, mv);
      if (!arm) return;
      for (i = 0; i < 6; i++) (function (a) { put(D, z, X.arm.slice(0, 2), function () { return 'ink'; }, function (x, y) { x = mv(x, y); return [x[0] + M.cos(a) * 1.6 * A, x[1] + M.sin(a) * 1.6 * A]; }); })(i * M.PI / 3);
      put(D, z, X.arm, bk ? function (c) { return c === 'ink' ? 'cWood2' : c; } : white, mv); i = mv(sh[0], sh[1]); if (!bk) { D.disc(i[0], i[1], 2.8, 'cWood'); D.disc(i[0], i[1], 1.5, 'ink'); }
    }
    if (m.split) for (i = -1; i < 2; i += 2) (function (sd, u) {      // two halves
      var a = -sd * (6 + u * 30) * DEG, c = M.cos(a), s2 = M.sin(a), px = hip[0], all = X.fig;
      function keep(q) { return cut(q, cx, cy, 0.88 * sd, 0.48 * sd); }
      X.fig = all.map(function (s) { return { c: s.c, k: s.k, p: keep(s.p) }; }).filter(function (s) { return s.p.length > 5; });
      board(function (x, y) { x -= px; y += 8; return [px + x * c - y * s2 + sd * (3 + u * 13), -8 + x * s2 + y * c - M.max(0, u - 0.55) * 170]; }, keep, sd < 0); X.fig = all; i = sd;
    })(i, m.split);
    else {
      for (i = 0; i < 2; i++) { D.line(hip[0], hip[1] + 22, hip[0] + 34 * w, -4, (i ? 3 : 5) * A, i ? 'cWood' : 'ink'); D.line(hip[0], 12, hip[0] + 28 * w, 12, (i ? 2 : 4) * A, i ? 'cWood' : 'ink'); }      // the strut
      board(T, null, true);
      if (bk) for (i = 0; i < 2; i++) { D.line(hip[0], 0, hip[0], hip[1] + 30, (i ? 3 : 5) * A, i ? 'cWood' : 'ink'); D.line(hip[0] - 9, hip[1] + 8, hip[0] + 9, hip[1] + 8, (i ? 3 : 5) * A, i ? 'cWood' : 'ink'); }
      else if (w === 1) {
        if (m.hole) D.disc(cx, cy, 3.6, 'ink');
        if (n > 1) plank(D, hip[0] + U[0] * 5, hip[1] + U[1] * 5, 16, A); if (n > 3) plank(D, hip[0], hip[1] - 20, -14, A);      // mended, and mended again
      }
    }
    boards(D);
    D.line(hip[0], -8, hip[0], -200, 5 * A, 'ink'); D.line(hip[0], -8, hip[0], -200, 3 * A, 'cWood');      // the stick goes on, down to where your thumbs are
    put(D, z, m.front === 'he' ? o.you.filter(function (q) { return q.c === 'you'; }) : o.you, plain);
    if (m.arm) reach(D, o, S);
  }
  function trans(q, mv, k) { for (var o = [], i = 0, a; i < q.length; i += 2) { a = mv(q[i], q[i + 1]); o.push(a[0] + k, a[1] - k * 0.3); } return o; }
  function plank(D, x, y, t, A) { var a = t * DEG, c = M.cos(a) * 11, s = M.sin(a) * 11; D.line(x - c, y - s, x + c, y + s, 5 * A, 'ink'); D.line(x - c, y - s, x + c, y + s, 3 * A, 'cWood2'); D.box(x - c * 0.8, y - s * 0.8, A, A, 'ink'); D.box(x + c * 0.8, y + s * 0.8, A, A, 'ink'); }
  // his blow out of the seats: one white line as long as the house. S goes straight, F comes round behind you, G comes down from above
  function reach(D, o, S) {
    var m = S.mem, H = hisSeat(S), x0 = seatX(H[0], H[1]), y0 = ROWS[H[0]][0] + 12 + (m.up || 0), T = o.you.chest, C = { S: [(x0 + T[0]) / 2, (y0 + T[1]) / 2], G: [T[0] + 4, 260], F: [x0 > 0 ? -170 : -128, x0 > 0 ? 150 : 48] }[m.blow], P = [], Q = [], i, j, t, u, x, y, w;
    for (j = 0; j < 2; j++) { for (P = [], Q = [], i = 0; i < 13; i++) { t = i / 12 * m.arm; u = 1 - t; x = u * u * x0 + 2 * u * t * C[0] + t * t * T[0]; y = u * u * y0 + 2 * u * t * C[1] + t * t * T[1]; w = (m.blow === 'G' ? 5 : 1.5 + 5 * (1 - i / 12)) + (j ? 0 : 2.4); P.push(x - w * 0.6, y - w * 0.6); Q.unshift(x + w * 0.6, y + w * 0.6); } D.poly(P.concat(Q), j ? 'blade' : 'edge'); }
  }
  var HOUSE = {
    pal: { cRail: '#b4685a', cSeat: '#8c4a48', cDark: '#54292f', cTrim: '#d9a184', cYou: '#3b2230', cMan: '#a68b86', cHim: '#e3cfc2', cWood: '#c98f4e', cWood2: '#e2b981', cFace: '#b8a984' },
    back: house, pose: pose5, over: over5,
    // he bows, goes down through the slot, and takes a seat. What comes up again is a board
    enter: function* (sc, S, api) {
      var m = S.mem, P = api.P, Y = LS.YOU, H = LS.HE, i, X = 38, up = [30,12,-5,3,0];
      m.real = true; m.away = true; m.empty = 1; m.cur = 1;
      function pic(he, s, cam) { return api.pic(sc, P(Y.ready, -X, 1), P(he, X, -1), s, cam); }
      yield* pic(H.ready, 0.35); api.sfx('whoosh_s', { vol: 0.5, pitch: 0.6 });
      for (i = 5; i >= 0; i--) { m.cur = i / 6; yield* pic(H.ready, 0.08); }
      m.empty = 2; api.sfx('tick'); yield* pic(H.knee, 0.45);                                      // one seat is taken. He bows to it
      api.sfx('whoosh_f', { vol: 0.5, pitch: 0.7 }); for (i = 1; i < 4; i++) { m.lift = -30 * i; yield* pic(H.knee, 0.07); }
      m.away2 = true; yield* pic(H.knee, 0.5);
      m.away = false; m.empty = 0; api.sfx('step'); yield* pic(H.knee, 0.6);                        // he is up there now
      m.away2 = false; m.real = false; api.sfx('clang', { vol: 0.4, pitch: 0.6 });
      for (i = 0; i < up.length; i++) { m.lift = -up[i] * 2; yield* pic(H.ready, i ? 0.09 : 0.12); }
      m.lift = 0; yield* pic(H.ready, 0.4);
    },
    wrapped: function* (sc, res, S, api) {
      var m = S.mem, P = api.P, Y = LS.YOU, H = LS.HE, i, X = res.won === 'r' ? 34 : 48, NEAR = { x: 0, y: 62, z: 0.78 };
      var mine = { S: cp(Y.dash, { af: [-10,20], b: 28, b2: undefined }), G: cp(Y.ready, { y: 41, t: 90, af: [10,60], b: 82 }), F: cp(Y.ready, { y: 36, t: 62, af: [-100,-140], b: -165, lf: [18,0], lb: [-18,0] }) }[res.p.k];
      m.seat = hisSeat(S); m.w = 1; LS.fx({ cloth: 'on' });      // the hit itself must not move him or turn the board before the scene is over
      function pic(a, xa, he, s, fx, front) { return api.pic(sc, P(a, xa, 1), P(he, X, -1), s, NEAR, fx, front); }
      function seat(s) { var q = hisSeat(S); return api.pic(sc, P(Y.ready, -40, 1), P(H.held, X, -1), s, { x: seatX(q[0], q[1]) * 0.92, y: ROWS[q[0]][0] + 22, z: 2 }); }      // up there, near
      yield* pic(Y.ready, -40, H.held, 0.35);
      if (res.won === 'r') {
        yield* pic(mine, -24, H.held, 0.55);                                                      // you go at the board. It only stands there
        m.up = 10; api.sfx('step'); yield* seat(0.65); yield* pic(mine, -20, H.held, 0.3);                              // somebody got up
        m.blow = res.r.k; m.arm = 0.7; api.sfx('whoosh_s', { pitch: 0.7 }); yield* pic(mine, -18, H.held, 0.05);
        m.arm = 1; api.hit(); yield* pic(Y.hit, -20, H.held, 0.08, { inv: 1, shake: [-3,1] });
        yield* pic(Y.hit, -24, H.held, 0.5, { hit: [-23, 62, 20, 200, 'cut'] });
        m.arm = 0.5; yield* pic(H.knee, -34, H.held, 0.12); m.arm = 0; m.up = 5; yield* pic(H.knee, -36, H.held, 0.5);
        m.up = 0; LS.fx(null); yield* pic(H.knee, -36, H.held, 0.65); m.arm = 0;
      } else {
        yield* pic(cp(Y.ready, { y: 34, t: 58, tw: 0.6, af: [-120,-160], b: 165, lf: [18,0], lb: [-20,0] }), -34, H.held, 0.6);
        api.sfx('whoosh_f'); yield* pic(cp(Y.ready, { y: 38, t: 60, tw: 0.4, af: [10,0], b: -14, sw: -150, lf: [26,0], lb: [-20,0], c: 178, cl: 1.3 }), -12, H.held, 0.06, null, 'you');
        LS.fx(null); m.split = 0.01; api.hit(); yield* pic(cp(Y.ready, { y: 34, t: 44, af: [-30,-36], b: -44, lf: [28,0], lb: [-22,0], c: 176, cl: 1.3 }), -4, H.held, 0.09, { inv: 1, hit: [X, 62, 30, 118, 'cut'] }, 'you');
        for (i = 1; i < 5; i++) { m.split = i * 0.12; yield* pic(cp(Y.ready, { y: 34, t: 46, af: [-30,-36], b: -44, lf: [28,0], lb: [-22,0], c: -150 }), -5, H.held, i < 2 ? 0.3 : 0.07, null, 'you'); }
        m.torn = true; m.up = 14; api.sfx('guard_break', { vol: 0.6, pitch: 0.8 });                  // and the one in the seat is cut
        for (i = 5; i < 9; i++) { m.split = i * 0.14; yield* pic(Y.ready, -10, H.held, 0.09, null, 'you'); }
        m.split = 0; m.away2 = true; yield* seat(0.8); m.up = 0; yield* pic(Y.ready, -34, H.held, 0.35);
        m.away2 = false; api.sfx('clang', { vol: 0.35, pitch: 0.6 }); for (i = 3; i >= 0; i--) { m.lift = -26 * i; yield* pic(Y.ready, -38, H.ready, i ? 0.08 : 0.35); }      // they have another one
      }
      m.split = 0; m.lift = 0; m.up = 0; m.torn = false; m.away2 = false; m.seat = null; m.w = undefined;
    }
  };
  LS.room(5, HOUSE);

  // ================================================================ VI: your button, from the front
  var HX = 4, HY = 136, RIM = [], i0;
  for (i0 = 0; i0 < 14; i0++) RIM.push(M.cos(i0 / 7 * M.PI) * (48 + (i0 * 5 % 7)), M.sin(i0 / 7 * M.PI) * (47 + (i0 * 3 % 6)));
  function inHole(p) { for (var i = 0, n = RIM.length, a, b, dx, dy; i < n; i += 2) { a = [HX + RIM[i], HY + RIM[i + 1]]; b = [HX + RIM[(i + 2) % n], HY + RIM[(i + 3) % n]]; dx = b[0] - a[0]; dy = b[1] - a[1]; p = cut(p, a[0], a[1], -dy, dx); } return p; }
  function rot(p, a, s, x, y) { for (var o = [], i = 0, c = M.cos(a), n = M.sin(a); i < p.length; i += 2) o.push(x + (p[i] * c - p[i + 1] * n) * s, y + (p[i] * n + p[i + 1] * c) * s); return o; }
  var HOOD = [-20,-46,22,-46,34,-16,36,12,22,34,0,41,-24,33,-37,10,-34,-18], FACE = [-17,25,17,25,23,9,16,-18,0,-31,-16,-18,-23,9];
  // the thumb: 0 away, 1 down on the wall. It follows S.pick, and the ground with it
  function press(S) {
    var m = S.mem, n = M.floor(S.t * 12); if (m.th === undefined) { m.th = 0; m.at = n; m.x = 0; }
    while (m.at < n) { m.at++; m.th = cl(m.th + (S.pick ? 0.5 : -0.25)); }
    if (S.pick) m.x = { S: -46, G: 0, F: 46 }[S.pick]; if (S.pick && S.t - S.pickT > 0.15) m.th = 1;
    return m.press !== undefined ? m.press : m.th > 0.7 ? 6 : m.th > 0.3 ? 3 : 0;
  }
  function gaze(S) {                                        // where it looks: at you, at him, at you; on a hit it jumps
    var h = S.hit ? S.t - S.hit.t : 9, j = M.floor(S.t * 0.9) % 6, g = [[-13,-7,0.12],[-13,-7,0.12],[-9,-10,0.2],[11,-8,-0.12],[11,-8,-0.16],[-4,4,0]][j], b = M.floor(S.t * 12) % 53;
    if (h < 0.35) g = S.hit.who === 'r' ? [16,10,-0.5] : [-10,-14,0.3];
    return { x: g[0], y: g[1] + (M.floor(S.t * 2) % 2 ? 1.5 : 0), a: g[2], s: (0.86 + M.min(7, hits(S)) * 0.055) * (h < 0.35 ? (S.hit.who === 'r' ? 0.6 : 1.35) : 1), shut: b < 2 };
  }
  function symbol(d, k, c) {
    if (k === 'S') { d.poly([-92,28,-80,16,74,166,92,206,50,188], c); d.poly([-104,66,-90,80,-34,24,-48,10], c); d.poly([-104,4,-92,-8,-78,26,-70,34,-80,42], c); }
    else if (k === 'G') { d.poly([-92,196,92,196,92,90,52,40,0,8,-52,40,-92,90], c); d.poly([-74,180,74,180,74,97,42,57,0,30,-42,57,-74,97], 'cFace'); d.poly([-56,164,56,164,56,104,0,52,-56,104], c); }
    else d.poly([76,204,0,198,-62,162,-92,104,-62,46,0,10,76,4,76,34,20,42,-24,68,-42,104,-24,140,20,166,76,174], c);
  }
  function thumb(d, x0, x, y, r, c, nail, line) {           // a thumb from the bottom of the phone, its nail to us
    if (line) { limb(d, x0, -150, x, y, r + 3, 'ink'); }
    limb(d, x0, -150, x, y, r, c); var a = M.atan2(x - x0, y + 150), q = rot([-r * 0.55, -r * 0.55, r * 0.55, -r * 0.55, r * 0.62, r * 0.3, r * 0.3, r * 0.72, -r * 0.3, r * 0.72, -r * 0.62, r * 0.3], -a, 1, x, y); d.poly(q, nail);
    limb(d, x - r * 0.45 - M.sin(a) * r * 1.5, y - r * 1.5, x + r * 0.45 - M.sin(a) * r * 1.5, y - r * 1.5, 1.6, nail);
  }
  function wall(d, S) {
    var m = S.mem, v = press(S), n = m.cr === undefined ? hits(S) : m.cr, g = gaze(S), i, j, a, l, w, x, y, P, Q, q, e, th = m.th || 0, lit = n > 3;
    d.fill('cOut'); d.poly([-116, 214 + v, 116, 214 + v, 116, 206 + v, -116, 206 + v], 'cSide');
    d.poly([-108,-20,-108,194,-98,204,98,204,108,194,108,-20], 'cSide'); d.poly([-104,-20,-104,192,-96,200,96,200,104,192,104,-20], 'cFace');
    symbol(d, S.hole, 'cSym');
    for (i = 0; i < 9 && i < 4 + n; i++) for (q = 0; q < (lit ? 2 : 1); q++) {      // the cracks: more and longer with every blow, and then there is something bright behind
      l = 14 + (i * 13) % 17 + n * (5 + (i * 5) % 7); a = i * 2.42 + 0.5; w = q ? M.min(4, n * 0.5) : 4.5 + M.min(4, n * 0.6); P = []; Q = [];
      for (j = 0; j < 6; j++) { e = a + [-0.05,0.12,-0.08,0.06,-0.1,0][j] * (i % 2 ? 1 : -1); x = HX + M.cos(e) * (44 + l * j / 5); y = HY + M.sin(e) * (44 + l * j / 5); e = w * (1 - j / (q ? 4 : 5)); if (e < 0) break; P.push(x - M.sin(a) * e, y + M.cos(a) * e); Q.unshift(x + M.sin(a) * e, y - M.cos(a) * e); }
      d.poly(P.concat(Q), q ? 'cLit' : 'ink');
    }
    d.box(-108, -20, 4, 214, 'cSide'); d.box(104, -20, 4, 214, 'cSide'); d.box(108, -20, 200, 234, 'cOut'); d.box(-308, -20, 200, 234, 'cOut');
    for (P = [], i = 0; i < RIM.length; i += 2) P.push(HX + RIM[i] * 1.07, HY + RIM[i + 1] * 1.07); d.poly(P, 'cSide');
    for (P = [], i = 0; i < RIM.length; i += 2) P.push(HX + RIM[i], HY + RIM[i + 1]); d.poly(P, 'ink');
    if (m.look === 'hand') { d.poly(inHole([HX - 40, HY + 34, HX - 14, HY + 46, HX + 30, HY + 40, HX + 60, HY - 4, HX + 40, HY - 40, HX - 30, HY - 40]), 'blade'); for (i = 0; i < 3; i++) d.poly([HX + 12 + i * 11, HY + 22 - i * 8, HX + 14 + i * 11, HY + 22 - i * 8, HX + 8 + i * 13, HY - 26, HX + 6 + i * 13, HY - 26], 'ink'); }
    else if (m.look !== 'none' && !g.shut) { P = inHole(rot(HOOD, g.a, g.s * 1.12, HX + g.x, HY + g.y)); if (P.length > 5) d.poly(P, 'blade'); P = inHole(rot(FACE, g.a, g.s * 1.12, HX + g.x * 1.35, HY + g.y * 1.35)); if (P.length > 5) d.poly(P, 'ink'); }
    e = v * 1.7;                         // the rim they stand on, tiny; it bends when something comes down
    d.poly([-140, e, -78, 0, 78, 0, 140, e, 140, -400, -140, -400], 'cSide'); d.poly([-140, e - 13, -78, -13, 78, -13, 140, e - 13, 140, -400, -140, -400], 'ink');
    if (th > 0.2 && m.press === undefined) thumb(d, m.x * 1.7, m.x * 0.5 + HX * 0.5, th > 0.7 ? HY - 10 : 40 + th * 40, 34, 'cThumb', 'cNail');
  }
  function pose6(dr, S) {
    var m = S.mem, v = press(S), g = gaze(S), he = dr.he, yo = dr.you, c = dr.cam; m.front = dr.front;
    if (resting(dr)) { he = cp(he, { h: g.a * 130 + (S.pick ? -16 : 0), y: he.y - (S.pick ? 3 : 0) }); if (S.pick) yo = cp(yo, { y: yo.y - 3, h: 14 }); }      // the small head goes where the big one goes
    if (m.sqHe) he = lift(he, FAR); if (m.sqYou) yo = lift(yo, FAR);
    return cp(dr, { he: he, you: yo, cam: { x: c.x, y: c.y + v, z: c.z } });
  }
  function over6(D, o, S) {
    var m = S.mem, z = o.cam.z, b, f, s;
    if (m.sqHe) { shift(o.he, -FAR); s = m.sqHe; b = o.he.chest[0]; put(D, z, o.he, white, function (x, y) { return [b + (x - b) * (1.5 - s * 0.5), M.max(0, y) * s]; }, null, s < 0.5); }
    if (m.sqYou) { shift(o.you, -FAR); s = m.sqYou; f = o.you.chest[0]; put(D, z, o.you, plain, function (x, y) { return [f + (x - f) * (1.5 - s * 0.5), M.max(0, y) * s]; }, null, s < 0.5); }
    if (m.fin) finger(D, m.fin[0], m.fin[1]);
    if (m.tb) thumb(D, 74, m.tb[0], m.tb[1], 36, 'cThumb', 'cNail', true);
  }
  function finger(D, x, y) {                                // a white finger out of the hole, bent at the knuckle. y: where its tip is
    var j, r = 13, kx = (HX + x) / 2 - 16, ky = M.max(HY + 8, y + 58); if (y > HY - 20) { kx = HX - 8; ky = HY - 2; }
    for (j = 0; j < 2; j++) { limb(D, HX + 6, HY - 4, kx, ky, j ? r : r + 2.8, j ? 'blade' : 'ink'); limb(D, kx, ky, x, y + r, j ? r - 1 : r + 1.8, j ? 'blade' : 'ink'); }
    limb(D, HX + 6, HY - 4, kx, ky, r, 'blade'); D.line(kx - 8, ky - 13, kx + 9, ky - 15, 2, 'ink'); D.line((kx + x) / 2 - 9, (ky + y + r) / 2, (kx + x) / 2 + 7, (ky + y + r) / 2 - 2, 2, 'ink');
  }
  LS.room(6, {
    pal: { cOut: '#2b2822', cSide: '#857a5e', cSym: '#998b66', cLit: '#fff3b0', cThumb: '#6d5a48', cNail: '#9c8468' },
    back: function (d, S) { if (S.mem.dive) house(d, S.mem.dive, S.mem.near); else wall(d, S); },
    pose: function (dr, S) { return S.mem.dive ? cp(dr, { he: cp(dr.he, { y: FAR }), you: cp(dr.you, { y: FAR }) }) : pose6(dr, S); },
    over: function (D, o, S) { if (!S.mem.dive) over6(D, o, S); },
    // into the bright thing the one in the middle holds, into its three buttons, onto the one with the hole
    enter: function* (sc, S, api) {
      var m = S.mem, P = api.P, Y = LS.YOU, H = LS.HE, i, Z = [[0,62,0.8,0.45],[0,78,1.5,0.16],[0,82,3,0.16],[0,82,5.6,0.5],[0,76.5,11,0.12],[0,76,24,0.12],[0,76,70,0.12]];
      m.dive = { n: 5, t: 0.1, pickT: 0, pick: 'G', turn: 12, thrown: 6, hits: { p: 4, r: 4 }, hp: S.hp, hit: null, mem: { full: 36 } };
      for (i = 0; i < Z.length; i++) { m.near = i > 1; if (i === 1 || i === 4) api.sfx('whoosh_s', { vol: 0.5, pitch: 0.7 + i * 0.1 }); m.dive.pick = i ? 'G' : null; yield* api.pic(sc, Y.ready, H.ready, Z[i][3], { x: Z[i][0], y: Z[i][1], z: Z[i][2] }); }
      m.dive = null; m.look = 'none';
      function pic(a, b, s, y) { return api.pic(sc, P(lift(a, y || 0), -31, 1), P(lift(b, y || 0), 31, -1), s); }
      yield* pic(Y.ready, H.ready, 0.1, 190); yield* pic(Y.ready, H.ready, 0.08, 80); m.press = 5; api.sfx('step', { vol: 0.8 }); yield* pic(H.knee, H.knee, 0.35); m.press = undefined;
      yield* pic(Y.ready, H.ready, 0.5); m.look = null; api.sfx('seal', { vol: 0.6, pitch: 0.6 }); yield* pic(Y.ready, cp(H.ready, { h: -30 }), 0.7);      // and then somebody is home
    },
    // lost: the hole goes empty, and a finger as big as you are presses you like a button. won: your own thumb does it to him
    wrapped: function* (sc, res, S, api) {
      var m = S.mem, P = api.P, Y = LS.YOU, H = LS.HE, C = { x: 0, y: 72, z: 0.72 }, i, n = hits(S);
      var mine = { S: cp(Y.ready, { y: 40, t: 70, af: [60,80], b: 100 }), G: cp(Y.ready, { t: 92, af: [10,70], b: 86 }), F: cp(Y.ready, { y: 38, t: 66, af: [-100,-140], b: -160 }) }[res.p.k];
      var poke = cp(H.held, { t: 92, h: -8, af: [60,40], b: 60 }), poked = cp(H.held, { t: 70, h: 14, af: [-50,-80], b: -84 }), up = cp(H.ready, { t: 104, h: 34, af: [-30,10], b: 60 });
      function pic(a, b, s, fx, front) { return api.pic(sc, P(a, -31, 1), P(b, 31, -1), s, C, fx, front); }
      m.press = 0; m.cr = n; LS.fx({ cloth: 'on' }); yield* pic(mine, H.held, 0.4);
      if (res.won === 'r') {
        m.look = 'none'; yield* pic(mine, H.held, 0.5);                                            // it is not looking any more
        m.look = 'hand'; m.fin = [-22,128]; api.sfx('step', { vol: 0.5, pitch: 0.6 }); yield* pic(mine, poke, 0.14);
        m.fin = [-30,104]; yield* pic(cp(Y.ready, { h: 30, t: 98 }), poke, 0.65);
        m.fin = [-31,8]; m.sqYou = 0.16; m.press = 12; api.hit(); m.cr = n + 1; yield* pic(Y.ready, poked, 0.08, { inv: 1, shake: [0,4] }); yield* pic(Y.ready, poked, 0.55, { dust: [-56,-1,-4,1] });
        m.fin = [-30,60]; m.press = 4; yield* pic(Y.ready, poked, 0.1); m.fin = [-24,118]; m.press = 0; yield* pic(Y.ready, poke, 0.12);
        m.fin = null; m.look = 'none'; LS.fx(null); yield* pic(Y.ready, H.ready, 0.35); m.look = null; m.sqYou = 0.5; yield* pic(Y.ready, H.ready, 0.09); m.sqYou = 0; yield* pic(H.knee, H.ready, 0.5);
      } else {
        yield* pic(cp(Y.ready, { t: 96, af: [90,100], b: 95 }), H.held, 0.45);                      // you lift your blade, and something behind the glass lifts too
        m.tb = [44,-60]; api.sfx('whoosh_f', { pitch: 0.5 }); yield* pic(cp(Y.ready, { t: 96, af: [90,100], b: 95 }), H.held, 0.12); m.tb = [42,-34]; yield* pic(cp(Y.ready, { t: 96, af: [90,100], b: 95 }), up, 0.5);
        m.tb = [33,26]; m.press = 12; LS.fx(null); m.sqHe = 0.14; api.hit(); m.cr = n + 3; yield* pic(cp(Y.ready, { y: 34, t: 58, af: [-40,-60], b: -80 }), up, 0.09, { inv: 1, shake: [0,4] }); yield* pic(cp(Y.ready, { y: 34, t: 58, af: [-40,-60], b: -80 }), up, 0.55, { dust: [-8,-1] });
        m.tb = [40,-40]; m.press = 4; m.look = 'none'; yield* pic(Y.ready, up, 0.1); m.tb = null; m.press = 0; yield* pic(Y.ready, up, 0.85);      // he is as flat as the thing he is painted on
        m.look = null; for (i = 0; i < 3; i++) { m.sqHe = [0.4,0.75,1.12][i]; yield* pic(Y.ready, H.ready, 0.09); } m.sqHe = 0; yield* pic(Y.ready, H.ready, 0.35);
      }
      m.press = m.cr = undefined; m.fin = m.tb = null; m.look = null; m.sqHe = m.sqYou = 0;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
