// SHOW ME MY RIVAL 2.0 - the Duel read from his body: what stands on the screen beside the two of them. Plan: v2/DUEL_WATCH.md. Torn paper and brush (R.Soot).
//   above: two healths, in the last light five cuts each. Under it what comes next, large for a moment and gone. On his side a scrap of paper with an eye and the blow he expects of you
//   when you may strike, everything points at you: the buttons are framed in light, the frame burns away with your time, and a white arrow lies on the ground from you to him
//   a rule: a few words, a small picture that shows what comes of what, one sentence
(function (R) {
  'use strict';
  var W = R.Watch, X = R.DuelWatch, DF = R.DuelFlow, K = R.Soot, D = R.D, M = Math, U = W.ui, T = U.T, INK = K.INK, RED = K.HIS, WHITE = K.WHITE, BONE = K.BONE, DEEP = K.DEEP, SOFT = K.DUST, BEAT = W.ANSWER, NAME = U.NAME, YOU = R.Pal.R7.wood[3], TURN = null, LAST = null, CARD = null, LAG = { p: 0, r: 0 }, was = 0;
  function E() { return R.Engine; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(u) { u = cl(u); return u * u * (3 - 2 * u); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function rect(g, x, y, w, h, c) { D.rect(g, x, y, w, h, c); }
  function sign(g, k, x, y, z, c) { K.sign(g, k, M.round(x - z / 2), M.round(y - z / 2), z, c || INK); }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p, vol: v }); } catch (e) { /* silent */ } }
  function mark(g, x, y, h, c) { for (var i = 0; i < h; i++) rect(g, x + M.round((h - i) * 0.3), y + i, i === 0 || i === h - 1 ? 2 : 4, 1, c); }      // one cut of a pen

  // what came of the last blow, for the scrap of paper and the row of strokes
  ['answer', 'throw'].forEach(function (n) { var f = X[n]; X[n] = function (F) { var e = F.read && F.read.k, r = f.apply(this, arguments); LAST = { r: r, e: e, at: 0 }; return r; }; });
  (function (f) { DF.open = function (S, sc) { TURN = LAST = CARD = null; LAG = { p: sc.view.p, r: sc.view.r }; if (f) return f.apply(this, arguments); }; })(DF.open);

  // ------------------------------------------------------------------ above
  function bar(g, x, y, w, v, lag, max, c, right) { var a = M.ceil(w * M.max(0, v) / max), b = M.ceil(w * M.max(0, lag) / max); rect(g, x, y + 2, w, 5, DEEP); if (b > a) rect(g, right ? x + w - b : x, y, b, 9, SOFT); if (a > 0) { rect(g, right ? x + w - a : x, y, a, 9, c); rect(g, right ? x + w - a - 1 : x + a, y + 2, 1, 5, c); } }
  DF.top = function (g, sc) {
    var F = sc.view, y = U.layout().top, h = X.HOURS[F.i], i, now = E().real, dt = M.min(0.1, M.max(0, now - was)); was = now; ['p', 'r'].forEach(function (q) { LAG[q] = LAG[q] < F[q] ? F[q] : M.max(F[q], LAG[q] - dt * 9); });
    if (DF.still) DF.still(g, sc); if (sc.eyes) arrow(g, sc); K.slab(g, 0, y + 17, false); T(g, 'YOU', 3, y + 6, WHITE); T(g, 'HIM', 177, y + 6, RED, 'right');
    if (h.even) for (i = 0; i < 5; i++) { mark(g, 24 + i * 11, y + 3, 12, i < F.p ? WHITE : DEEP); mark(g, 149 - i * 11, y + 3, 12, i < F.r ? RED : DEEP); }
    else { bar(g, 23, y + 5, 60, F.p, LAG.p, F.pMax, WHITE); bar(g, 97, y + 5, 60, F.r, LAG.r, F.rMax, RED, true); }
    if (!sc.cardId) { scrap(g, sc, y + 27); if (sc.kind === 'song') row(g, sc, y + 32); turn(g, sc, y + 88); }
  };
  // his strokes as a row of marks: turned ones are filled, the one that comes now is framed
  function row(g, sc, y) { var i, n = sc.n, d = M.min(13, 88 / n | 0), x = 55 - n * d / 2, b = K.beat(), full = sc.at + (LAST && LAST.r.done && LAST.r.won === 'p' && LAST.r.i === sc.at ? 1 : 0); K.stroke(g, x - 9, y - 5, n * d + 18, 21, 0, 0, 7, false, true); for (i = 0; i < n; i++) { if (i === full) { mark(g, x + i * d + 1, y - 1, 13, RED); if (b) mark(g, x + i * d + 2, y + 1, 9, INK); } else mark(g, x + i * d + 2, y + 1, 9, i < full ? WHITE : DEEP); } }

  // ------------------------------------------------------------------ what comes next: large, for a moment. HIS comes in from his side in red, YOURS from yours on white paper
  DF.turn = function (sc, kind, n) { TURN = { k: kind, n: n, at: E().real }; sc.note = null; if (kind === 'yours') { sfx('bell', 1.5, 0.4); sfx('page', 1, 0.5); } else sfx(kind === 'song' ? 'drum' : 'tick_low', 0.8, 0.5); };
  function turn(g, sc, y) {
    if (!TURN) return; var t = E().real - TURN.at, q = TURN.k, mine = q === 'yours', long = mine ? 1.15 : q === 'song' ? 1.2 : 0.85, u, e, s = { his: 'HIS STROKE', yours: 'YOUR STROKE', song: TURN.n + ' STROKES', either: 'EITHER OF YOU', back: 'AND HIS' }[q], z, w, x, d = q === 'his' || q === 'back' || q === 'song' ? 1 : q === 'yours' ? -1 : 0; if (!TURN.end && !mine && sc.b && sc.eyes && sc.t >= 0 && t > 0.3 && t < long) TURN.end = t; long = TURN.end || long; u = ease(t / 0.13); e = ease((t - long) / 0.14); if (e >= 1 || !s) return;
    z = K.fit(s, mine ? 20 : 17, 146, 10); w = K.wide(s, z) + 22; x = 90 + d * (1 - u + e) * 170; g.save(); if (!d) { g.beginPath(); g.rect(90 - 90 * (u - e), 0, 180 * (u - e), 400); g.clip(); }
    if (mine) K.paper(g, x - w / 2, y - 7, w, z + 16, 35, { deep: 3 }); else { K.stroke(g, x - w / 2, y - 6, w, z + 14, 0, 0, 8, false, true); rect(g, x - w / 2 + 8, y + z + 5, w - 18, 2, d ? RED : WHITE); if (!d) rect(g, x, y + z + 5, w / 2 - 10, 2, RED); } K.big(g, s, x, y + 1, z, mine ? INK : WHITE, { align: 'center' }); g.restore();
  }

  // ------------------------------------------------------------------ he watches you: an eye, and the blow he expects. It is struck through when you did it and he was ready, torn when you did not
  function eye(g, x, y, c, shut) { if (shut) { rect(g, x - 6, y, 13, 2, c); return; } D.poly(g, [x - 8, y + 0.5, x - 3, y - 4, x + 4, y - 4, x + 9, y + 0.5, x + 4, y + 5, x - 3, y + 5], c); D.disc(g, x + 0.5, y + 0.5, 3, WHITE); rect(g, x - 1.5 - 1, y, 2, 2, RED); }      // it looks at you
  function leaf(g, k, x, y, o) { o = o || {}; K.paper(g, x, y, 30, 41, 37, { kind: 0 }); rect(g, x + 14, y - 5, 1, 7, INK); rect(g, x + 13, y + 1, 3, 3, RED); eye(g, x + 14, y + 10, INK); sign(g, k, x + 15, y + 28, 18, o.c || INK); }
  function half(g, x, y, up, f) { var i, l = up ? [x - 4, y - 9, x + 36, y - 9] : [x - 4, y + 52, x + 36, y + 52]; g.save(); g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); for (i = 8; i >= 0; i--) g.lineTo(x - 4 + i * 5, y + 26 - i * 2 + (i & 1 ? 3 : -1)); g.closePath(); g.clip(); f(); g.restore(); }
  function scrap(g, sc, y) {
    var x = 113, k = sc.read && sc.read.k, l = LAST, t, now = E().real, r = l && l.r, u; if (r && r.done && !l.at) l.at = now;
    if (r && l.at && l.e && !turning() && (r.habit || r.unread)) {
      t = now - l.at; if (t < 1.25) {
        sc.note = null; if (r.habit) { x -= t < 0.1 ? 3 : 0; y += M.sin(t * 60) * 2 * cl(1 - t * 4); leaf(g, l.e, x, y, { c: RED }); u = cl(t / 0.08); if (u >= 1) { D.line(g, x - 3, y + 17, x + 32, y + 39, RED, 4); D.line(g, x + 32, y + 17, x - 3, y + 39, RED, 4); } word(g, 'HE KNEW', y + 46, RED); }
        else { u = t * t * 34; half(g, x - t * 14, y, true, function () { leaf(g, l.e, x - t * 14, y - M.sin(cl(t * 2) * 3) * 4); }); if (y + u < 190) half(g, x + t * 5, y + u, false, function () { leaf(g, l.e, x + t * 5, y + u); }); word(g, 'SURPRISED', y + 46, WHITE); }
        return;
      } }
    if (!k) { CARD = null; return; } if (!CARD || CARD.k !== k) CARD = { k: k, at: now }; t = now - CARD.at; u = 1 - ease(t / 0.2); leaf(g, k, x, y - u * 70); if (t < 2.6 && !turning()) word(g, 'EXPECTS', y + 46, BONE);
  }
  function word(g, s, y, c) { var w = R.Font.width(s) + 10; K.stroke(g, 128 - w / 2, y - 3, w, 13, 0, 0, 5, false, true); if (c === RED) rect(g, 130 - w / 2, y - 2, w - 6, 11, RED); T(g, s, 128, y, c === RED ? WHITE : c, 'center'); }
  function turning() { return TURN && E().real - TURN.at < 1.3; }

  // ------------------------------------------------------------------ you may strike
  function mine(sc) { return sc.eyes && sc.open && !sc.press && !sc.cardId && (sc.kind === 'yours' || sc.kind === 'either' && sc.t < 0); }
  function arrow(g, sc) {      // light on the ground, from you to him
    if (!mine(sc)) return; var st = sc.stage.st, y = sc.stage.floor + 11, a = st.screenX(sc.stage.P) + 6, b = st.screenX(sc.stage.V) - 14, t = E().real, i, x, n = 4; rect(g, a, y - 2, b - a - 8, 7, INK); rect(g, a + 2, y - 1, b - a - 9, 5, WHITE); D.poly(g, [b + 3, y + 1.5, b - 12, y - 10, b - 12, y + 13], INK); D.poly(g, [b, y + 1.5, b - 10, y - 7, b - 10, y + 10], WHITE);
    for (i = 0; i < n; i++) { x = a + 4 + ((t * 1.6 + i / n) % 1) * (b - a - 24); D.poly(g, [x, y - 1, x + 3, y - 1, x + 6, y + 1.5, x + 3, y + 4, x, y + 4, x + 3, y + 1.5], RED); }
  }
  DF.hand2 = function (g, sc) {
    var L = U.layout(), y = L.cards - 5, h = L.bottom - y + 1, l, c, w, on = mine(sc); U.hand(g, sc); if (!on) return;
    l = sc.kind === 'yours' ? cl(sc.left) : 1; c = l < 0.28 && (E().real * 8 | 0) % 2 ? RED : WHITE; rect(g, 0, y - 1, 180, 5, INK); w = M.round(90 * l); rect(g, 90 - w, y - 1, 2 * w, 4, c); h = M.min(h, E().H - y); w = M.round(h * cl(l * 1.6)); rect(g, 0, y, 2, w, c); rect(g, 178, y, 2, w, c);
  };

  // ================================================================ small figures. He: a long closed coat, with the three leans he has in the fight. You: a hood
  // k: how he stands, u: how far. o: { me, sword: how the blade lies, bare, fall 0..1, d: the way he looks }
  var TOP = { N: [0, 0], S: [-11, 1], G: [0, 11], F: [12, 7] }, FOOT = { N: [4, 4], S: [6, 6], G: [12, 12], F: [8, 12] }, BL = { N: [13, 12], S: [2, -20], G: [1, -19], F: [-19, 6] }, HAND = { N: [6, 12], S: [2, -3], G: [10, 7], F: [-5, 9] };
  function man(g, x, y, k, u, o) {
    o = o || {}; k = k || 'N'; var d = o.d || (o.me ? 1 : -1), z = (o.me ? 0.98 : 1.24) * (o.z || 1), c = o.me ? YOU : INK, f = o.fall || 0, a = TOP.N, b = TOP[k], tx = mix(a[0], b[0], u) * z, ty = mix(a[1], b[1], u) * z, w0 = mix(4, FOOT[k][0], u) * z, w1 = mix(4, FOOT[k][1], u) * z, s = o.sword || 'N', hx, hy, sx, sy, h = 27 * z, n;
    if (f) { tx -= 15 * f; ty += 15 * f * z; } sx = x + d * tx; sy = y - h + ty; if (f > 0.9) sy = y - 8;
    D.poly(g, [x - d * w1, y, x + d * w0, y, sx + d * 4 * z, sy, sx - d * 4 * z, sy], c); if (!o.me) { D.line(g, sx, sy + 1, sx - d * (5 + 7 * (k === 'F' ? u : 0)), sy + 11 - (k === 'F' ? 5 * u : 0), RED, 2); if (k === 'S' && u > 0.5) D.line(g, x, y - 9, x + d * 8, y - 1, c, 3); }
    n = 4.2 * z; D.disc(g, sx + d, sy - 4 * z, n + 0.6, c); if (o.me) D.poly(g, [sx - d * 7, sy + 5, sx - d * 3, sy - 8, sx + d * 4, sy - 7, sx + d * 6, sy + 5], c); rect(g, sx + (d > 0 ? 1 : -5), sy - 4 * z - 3, 4, o.me ? 5 : 7, WHITE); rect(g, sx + (d > 0 ? 3 : -4), sy - 4 * z - 1, 1, 1, INK);
    if (!o.bare && f < 0.4) { hx = sx + d * HAND[s][0] * z; hy = sy + HAND[s][1] * z; if (hy > y - 4) hy = y - 4; D.line(g, sx, sy + 4, hx, hy, c, 2); D.line(g, hx, hy, hx + d * BL[s][0] * z, M.min(y - 1, hy + BL[s][1] * z), DEEP, 2); }
  }
  function blade(g, x, y) { D.line(g, x - 9, y - 1, x + 7, y - 1, DEEP, 2); rect(g, x + 7, y - 4, 2, 6, INK); rect(g, x + 9, y - 2, 4, 2, INK); }                                       // it lies on the ground
  function part(t, l) { var s = 0, i; for (i = 0; i < l.length; i++) s += l[i]; t %= s; for (i = 0; i < l.length; i++) { if (t < l[i]) return [i, t / l[i]]; t -= l[i]; } return [0, 0]; }
  function flash(g, x, y, u) { var i, a; if (u >= 0 && u < 1) for (i = 0; i < 8; i++) { a = i * 0.785 + 0.3; D.line(g, x + M.cos(a) * (3 + 5 * u), y + M.sin(a) * (3 + 5 * u), x + M.cos(a) * (6 + 9 * u), y + M.sin(a) * (6 + 9 * u), RED, 2); } }
  function yes(g, x, y) { D.line(g, x - 4, y, x - 1, y + 4, INK, 2); D.line(g, x - 1, y + 4, x + 5, y - 4, INK, 2); }
  function no(g, x, y, z) { z = z || 5; D.line(g, x - z, y - z, x + z, y + z, RED, 2); D.line(g, x + z, y - z, x - z, y + z, RED, 2); }
  function hp(g, x, y, n, c, lost) { for (var i = 0; i < 5; i++) rect(g, x + i * 6, y, 5, 5, i < n ? c : i < n + (lost || 0) ? RED : SOFT); }
  function key(g, k, x, y, on) { rect(g, x - 11, y - 11, 22, 22, on ? INK : SOFT); rect(g, x - 9, y - 9, 18, 18, on ? INK : BONE); sign(g, k, x, y, 16, on ? WHITE : INK); }      // a button
  function ground(g, x, w) { rect(g, x, 60, w, 1, SOFT); }

  // each: g, t, and x from 0 to 156, y from 0 to 64
  var SHOW = {
    truth: function (g, t) {      // he leans, that IS the blow, and what beats it wins
      var q = part(t, [0.5, 1.5, 1]), r = M.floor(t / 3) % 3, k = ['S', 'G', 'F'][r], u = q[0] ? 1 : ease(q[1] * 2), hit = q[0] === 2; ground(g, 8, 72); man(g, 48, 60, k, u, { sword: q[0] ? k : 'N', fall: hit ? 0.01 : 0 }); if (q[0]) { T(g, 'HE DOES', 108, 3, DEEP, 'center'); sign(g, k, 108, 22, 20); }
      if (hit) { T(g, 'YOU WIN', 108, 38, RED, 'center'); key(g, BEAT[k], 142, 22, true); flash(g, 48, 34, q[1] * 2); no(g, 108, 22, 9); } else if (q[0] && q[1] > 0.5) key(g, BEAT[k], 142, 22, false);
    },
    habit: function (g, t) {      // you do it: struck. You do not: the paper is torn and he pays
      var q = part(t, [1.1, 1.3, 1.1, 1.3]), good = q[0] > 1, k = good ? 'F' : 'G', done = q[0] & 1, i = 0; g.save(); if (done && good) { half(g, 60 - 8 * q[1], 12, true, function () { leaf(g, 'G', 60 - 8 * q[1], 12); }); half(g, 62, 14 + 10 * q[1], false, function () { leaf(g, 'G', 62, 14 + 10 * q[1]); }); } else leaf(g, 'G', 60, 12, { c: done ? RED : INK }); g.restore();
      if (done && !good) no(g, 75, 38, 13); T(g, 'YOU', 22, 2, DEEP, 'center'); key(g, k, 22, 26, done || q[1] > 0.6); man(g, 128, 49, 'N', 0); hp(g, 7, 52, done && !good ? 3 : 5, INK, done && !good ? 2 : 0); hp(g, 111, 52, done && good ? 3 : 5, INK, done && good ? 2 : 0); if (done) flash(g, good ? 126 : 22, 28, q[1] * 2 + i);
    },
    yours: function (g, t) {      // he changes how he stands, and you strike when he has just come to rest
      var q = part(t, [0.35, 0.75, 0.35, 0.45, 0.9]), a = q[0], k = a < 2 ? 'S' : 'G', hit = a === 4; ground(g, 6, 98); man(g, 82, 60, k, a & 1 || hit ? 1 : ease(q[1]), { sword: k }); man(g, hit ? 52 : 26, 60, hit ? 'F' : 'N', hit ? 0.6 : 0, { me: true, sword: hit ? 'F' : 'N' }); if (a > 2) key(g, 'F', 132, 24, hit || q[1] > 0.6); T(g, 'YOU', 132, 40, a > 2 ? INK : SOFT, 'center'); if (hit) { flash(g, 76, 44, q[1] * 1.6); } else { D.line(g, 36, 12, 60, 12, INK, 2); D.poly(g, [67, 12, 59, 7, 59, 17], INK); }
    },
    song: function (g, t) {      // all answered: he falls. One missed: it is over
      var l = [0.42, 0.42, 0.42, 1.2, 0.42, 0.42, 1.2], q = part(t, l), bad = q[0] > 3, i = bad ? q[0] - 4 : q[0], end = q[0] === 3 || q[0] === 6, ks = ['S', 'F', 'G'], n = bad ? M.min(i, 1) : i; for (i = 0; i < 3; i++) { sign(g, ks[i], 18 + i * 20, 12, 13, i <= n ? INK : SOFT); if (i < n) sign(g, BEAT[ks[i]], 18 + i * 20, 34, 16, INK); } if (bad && end) no(g, 38, 34, 8);
      ground(g, 72, 80); man(g, 128, 60, end ? 'N' : ks[M.min(2, n)], end ? 0 : ease(q[1] * 2.5), { sword: end ? 'N' : ks[M.min(2, n)], fall: end && !bad ? ease(q[1] * 3) : 0 }); man(g, 92, 60, 'N', 0, { me: true, fall: end && bad ? ease(q[1] * 3) : 0 }); if (end) flash(g, bad ? 92 : 126, 40, q[1] * 2.4);
    },
    either: function (g, t) {      // you first while he stands, or he first and you answer
      var q = part(t, [0.7, 1, 0.7, 1]), his = q[0] > 1, go = q[0] & 1; ground(g, 22, 112); man(g, go && !his ? 72 : 48, 60, go && !his ? 'F' : 'N', 0.6, { me: true, sword: go && !his ? 'F' : 'N' }); man(g, go && his ? 92 : 108, 60, his ? 'S' : 'N', go && his ? 1 : his ? ease(q[1]) : 0, { z: 0.82, sword: his ? 'S' : 'N' }); if (go) flash(g, his ? 62 : 98, 38, q[1] * 2);
      for (var i = 0; i < 5; i++) { mark(g, 5 + i * 9, 2, 11, INK); mark(g, 143 - i * 9, 2, 11, !his && go && i === 4 ? SOFT : RED); } T(g, his ? 'HE STARTS' : 'YOU START', 78, 4, his ? RED : INK, 'center');
    },
    terms: function (g, t) {      // his sword lay there and you stood still. Yours will lie there and he will stand still
      var q = part(t, [1.7, 1.7]), me = q[0] === 1; ground(g, 14, 128); man(g, 40, 60, me ? 'G' : 'N', me ? 0.7 : 0, { me: true, bare: me }); man(g, 116, 60, me ? 'N' : 'G', me ? 0 : 0.7, { bare: !me }); blade(g, me ? 62 : 92, 60); T(g, me ? 'HE WAITS' : 'YOU WAITED', 78, 4, me ? RED : INK, 'center'); D.poly(g, me ? [78, 26, 88, 20, 88, 32] : [78, 26, 68, 20, 68, 32], SOFT);
    },
    guess: function (g, t) {      // the same press twice: before he moves, and after
      var q = part(t, [0.8, 1.1, 0.8, 1.2]), late = q[0] > 1, go = q[0] & 1; ground(g, 48, 100); man(g, 122, 60, 'G', late ? ease(q[1] * 2 + go) : 0, { sword: late && go ? 'G' : 'N' }); man(g, go ? 86 : 70, 60, go ? 'F' : 'N', 0.5, { me: true, sword: go ? 'F' : 'N' }); eye(g, 24, 14, late ? INK : SOFT, !late); key(g, 'F', 24, 40, !!go); if (go) { if (late) { flash(g, 114, 44, q[1] * 2); yes(g, 24, 58); } else no(g, 104, 34, 6); }
    }
  };
  var TEXT = DF.RULES = {
    truth: ['HE NEVER LIES', 'HIS BODY ALWAYS SHOWS THE REAL BLOW, BUT HE IS FAST.'], habit: ['HE WATCHES YOU', 'THIS PAPER SHOWS THE BLOW HE EXPECTS FROM YOU.'], yours: ['YOUR STROKE', 'ATTACK RIGHT AFTER HE CHANGES HOW HE STANDS.'],
    song: ['MANY STROKES', 'ANSWER EVERY ONE, BECAUSE ONE MISS ENDS IT.'], either: ['FIVE CUTS EACH', 'ATTACK WHILE HE STANDS STILL, OR WAIT FOR HIS ATTACK.'], trade: ['BLOW FOR BLOW', 'YOU ATTACK FIRST. THEN HE ATTACKS AT ONCE.'], terms: ['HE DOES AS YOU DO', 'IF YOU LOSE YOUR SWORD, HE WILL WAIT FOR YOU TOO.'], guess: ['TOO SOON', 'A PRESS BEFORE YOU CAN SEE HIM MOVE CUTS NOTHING.'] };
  DF.card = function (g, sc) {
    var id = sc.cardId, l = TEXT[id], w, z, h, y, i, t = E().time - sc.cardAt; if (!l) return; w = R.Font.wrap(l[1], 146); z = K.fit(l[0], 15, 150, 9); h = z + 96 + w.length * 10; y = M.round((U.layout().y - 18 - h) / 2) + 8; y += M.round((1 - ease(t / 0.16)) * 14);
    K.stroke(g, -4, y - 6, 190, h + 16, 0, 0, 33, true); K.paper(g, 5, y, 170, h, 32, { deep: 4 }); K.big(g, l[0], 90, y + 9, z, INK, { align: 'center' }); g.save(); g.translate(12, y + z + 17); g.beginPath(); g.rect(-4, -2, 164, 68); g.clip(); SHOW[id](g, t); g.restore();
    for (i = 0; i < w.length; i++) T(g, w[i], 90, y + z + 88 + i * 10, INK, 'center'); K.stroke(g, 68, y + h + 1, 44, 13, 0, 0, 5, false, true); if (t % 1 < 0.7) T(g, 'TAP', 90, y + h + 4, WHITE, 'center');
  };

  // ------------------------------------------------------------------ two or three papers. Nobody tells you which: the same paper, the same ink, the same size
  var DOES = {
    wait: function (g, x, y, z) { man(g, x - 20, y, 'N', 0, { me: true, z: z }); man(g, x + 20, y, 'G', 0.7, { bare: true, z: z }); blade(g, x + 1, y); }, cut: function (g, x, y, z) { man(g, x - 20, y, 'F', 0.8, { me: true, sword: 'F', z: z }); man(g, x + 18, y, 'S', 0.7, { bare: true, z: z }); D.line(g, x + 2, y - 28 * z, x + 16, y - 7, INK, 3); }
  };
  DF.choice = function (g, sc) {
    var L = U.layout(), deed = sc.choosing === 'deed', l = DF.choices(), l0, s = deed ? 'WHAT DO YOU DO?' : 'HE HAS NO SWORD'; K.slab(g, L.y - 6, E().H - L.y + 6, true); l0 = deed ? L.y - 31 : L.top + 34; K.stroke(g, 90 - K.wide(s, 12) / 2 - 10, l0, K.wide(s, 12) + 20, 21, 0, 0, 6, false, true); K.big(g, s, 90, l0 + 4, 12, WHITE, { align: 'center' });
    l.forEach(function (b) {
      var p = sc.held2 === b.id, c = p ? WHITE : INK, x = b.x + b.w / 2, w = b.s.split(' '), z, i, hue = K.HUE[b.id], e; K.paper(g, b.x, b.y, M.floor(b.w), b.h, 41, { kind: p ? 2 : 0 });
      if (!deed) { z = K.fit(b.s, 13, b.w - 14, 8); K.big(g, b.s, x, b.y + b.h - z - 7, z, c, { align: 'center' }); if (!p) DOES[b.id](g, x, b.y + b.h - z - 12, M.min(1, (b.h - z - 16) / 46)); return; }
      e = K.HUES[hue]; rect(g, b.x + 3, b.y + 3, b.w - 6, 3, e[4]); rect(g, b.x + 3, b.y + b.h - 6, b.w - 6, 3, e[4]); rect(g, b.x + 3, b.y + 3, 3, b.h - 6, e[4]); rect(g, b.x + b.w - 6, b.y + 3, 3, b.h - 6, e[4]); w = b.id === 'letup' ? ['LET', 'HIM', 'UP'] : w; z = 11; for (i = 0; i < w.length; i++) { z = K.fit(w[i], 11, b.w - 14, 7); K.big(g, w[i], x, b.y + b.h / 2 - w.length * 8 + i * 16 + 2, z, c, { align: 'center' }); }
    });
  };
  SHOW.trade = SHOW.trade || function (g, t) { var q = part(t, [0.5, 0.7, 0.35, 0.9]), a = q[0]; ground(g, 22, 112); man(g, a === 1 ? 74 : 48, 60, a === 1 ? 'F' : 'N', 0.6, { me: true, sword: a === 1 ? 'F' : 'N' }); man(g, a === 3 ? 90 : 108, 60, a > 1 ? 'S' : 'N', a === 3 ? 1 : a === 2 ? ease(q[1]) : 0, { sword: a > 1 ? 'S' : 'N' }); if (a & 1) flash(g, a === 1 ? 100 : 60, 40, q[1] * 2); T(g, a < 2 ? 'YOU' : 'HE', 78, 4, a < 2 ? INK : RED, 'center'); };
  DF.word = function (g, s, y) { var w = R.Font.width(s) + 12, x = 58; if (w > 104) return U.line(g, s, y + 40, BONE); K.stroke(g, x - w / 2, y - 4, w, 15, 0, 0, 5, false, true); T(g, s, x, y, WHITE, 'center'); };      // one word on what went wrong, left of the paper
  DF.LEAF = leaf; DF.SHOWS = SHOW;
})(globalThis.RIVAL = globalThis.RIVAL || {});
