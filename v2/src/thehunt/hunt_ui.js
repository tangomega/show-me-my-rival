// SHOW ME MY RIVAL 2.0 - what the Hunt shows besides the fight, on torn paper and in ink (R.Soot, the hand of fight 1). It shows what will happen instead of saying it:
//   R.HuntUI.top(g, sc)    your health point by point (the piece his next hit takes blinks), the swords still to pull; last stage: the swords in both. Then his blows
//   R.HuntUI.hand(g, sc)   one short sentence, your three blows, RUN, his next hit
//   R.HuntUI.ending(g, sc) the three things you can do with the last sword
//   R.HuntUI.told / say    every sentence of the fight: what just happened, what matters now
// On a card: what it does to him if it lands (a drawing), what it BEATS and what it LOSES to among the blows he still holds (a dot each; crossed out: he has none).
// A blow both throw stands where it belongs: red BEATS it, white LOSES to it, in the last stage it hits BOTH. RED means the same everywhere: this one draws blood.
// Every place a thumb can press comes from the function that draws it: R.HuntUI.hit(sc, x, y).
(function (R) {
  'use strict';
  var U = R.HuntUI = {}, M = Math, P = R.Pal.R7, INK = P.night[0], BONE = P.bone[4], WHITE = P.bone[5], ASH = P.bone[3], GREY = P.stone[5], DUST = P.stone[4], DEEP = P.stone[3], RED = P.cloth[4], DARKRED = P.cloth[3], HOT = P.cloth[5];
  var KS = ['S', 'G', 'F'], NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function T(g, s, x, y, c, a, k) { R.Font.draw(g, s, M.round(x), M.round(y), c, { align: a || 'left', scale: k || 1 }); }
  U.T = T;
  U.layout = function () { var E = R.Engine, b = E.H - M.min(10, E.safe.bottom || 0), more = M.max(0, M.min(18, M.round((E.H - 320) * 0.3))), h = U.panelH = 116 + more; return { top: E.safe.top || 0, topH: 31, y: b - h, strip: b - h + 4, cards: b - h + 22, cardH: 70 + more, more: b - 21, moreH: 18, bottom: b }; };
  function on(sec) { return R.Engine.real % sec < sec / 2; }

  // ------------------------------------------------------------------ words
  function has(r, q) { return r.ev.indexOf(q) >= 0; }
  // What just happened: who beats whom, and what came of it
  U.told = function (r, F) {
    var a = NAME[r.p], b = NAME[r.r], k = NAME[r.k], s;
    if (r.run) return 'HE HITS AIR' + (has(r, 'forgot') ? '. YOUR RED IS GONE' : '');
    if (F.both) {
      if (F.over && F.over.both) return 'BOTH FALL. HE GETS UP';
      if (r.won === 'x') return 'BOTH ' + a + (has(r, 'sword') ? has(r, 'stab') ? '. A SWORD IN EACH' : '. A SWORD IN HIM' : has(r, 'stab') ? '. A SWORD IN YOU' : '. IT IS RED FOR BOTH NOW');
      s = r.won === 'p' ? 'YOUR ' + a + ' BEATS ' + b : 'HIS ' + b + ' BEATS ' + a; if (F.over) return s;
      return s + (r.won === 'p' ? has(r, 'sword') ? '. A SWORD IN HIM' : r.was && r.was.his.indexOf(r.r) >= 0 ? '. YOU STOP HIS RED BLOW' : has(r, 'arm') ? '. HIS ' + k + ' IS RED NOW' : '. IT WAS WHITE: NO SWORD' : has(r, 'stab') ? '. A SWORD IN YOU' : has(r, 'open') ? '. YOUR ' + k + ' IS RED NOW' : '. IT WAS WHITE: NO SWORD');
    }
    s = r.same ? 'BOTH ' + a + (r.won === 'p' ? ': RED WINS' : ': WHITE LOSES') : r.won === 'p' ? 'YOUR ' + a + ' BEATS ' + b : 'HIS ' + b + ' BEATS ' + a; if (F.over) return s;
    if (r.won === 'p' && has(r, 'arm') && !has(r, 'hold')) return s + '. HIS ' + k + ' TURNS RED';
    if (r.won === 'p') return s + (has(r, 'sword') ? has(r, 'hold') ? '. SWORD OUT, AND HE STAYS DOWN' : '. A SWORD COMES OUT' : has(r, 'hold') ? '. HE IS DOWN' : r.back > 0 ? '. HIS HIT IS SMALL AGAIN' : r.heal ? '. +1 HEALTH' : '. HE FEELS NOTHING');
    return s + (has(r, 'loose') ? '. HE IS UP AGAIN' : F.only && has(r, 'forgot') ? '. ONLY ' + k + ' IS RED NOW' : has(r, 'open') ? F.p.hand[r.k] ? '. YOUR ' + k + ' IS RED NOW' : '. ' + k + ' IS RED IN YOUR NEXT HAND' : '. YOU LOSE ' + r.dmg);
  };
  // He was kept waiting. q: what R.Hunt.wait gave back
  U.waited = function (q) { return q.arms ? 'YOU WAITED. HIS ' + NAME[q.arms] + ' IS RED NOW' : q.dulls ? 'YOU WAITED. YOUR ' + NAME[q.dulls] + ' TURNS WHITE' : 'YOU WAITED. HE HITS HARDER'; };
  // The one sentence that matters while you choose, or none: { s, at: a kind the arrow points at }. first(id): true once in a lifetime
  U.say = function (F, first) {
    var N = R.Hunt, y = N.knows(F), s = N.sit(F), q, k = F.both ? null : KS.filter(function (z) { return N.isOpen(F, z) && F.p.hand[z] > 0; })[0], DID = { S: 'STRUCK', G: 'GUARDED', F: 'FEINTED' }, WHEN = { open: 'ON NEW BLOWS', hurt: 'ONCE HIT', hit: 'AFTER HIS HIT' };
    if (k && !F.held && first('red')) return { s: 'THIS HURTS HIM NOW', at: k };
    if (F.held) return { s: 'HE IS DOWN. LAND ANY BLOW' };
    if (F.arm && hurts(F) && first('hisred')) return { s: 'HIS RED HITS ' + F.arm + ' HARDER', hot: true };
    if (F.both && F.mine === 1) return { s: F.swords === 1 ? 'IF BOTH FALL, HE WINS' : 'ONE MORE SWORD ENDS YOU', hot: true };
    if (F.both && F.swords === 1) return { s: 'ONE MORE SWORD ENDS HIM' };
    if (F.both && F.turn === 0) return { s: 'SIX SWORDS IN ONE BODY END IT' };
    if (y) return { s: 'HE EXPECTS ' + NAME[y.k] + '. OFTEN: ' + NAME[N.ANS[y.k]], hot: true };
    q = N.known(F).filter(function (z) { return z.sit === s; })[0];
    if (q && F.r.hand[q.k]) return { s: WHEN[s] + ' HE ' + DID[q.k] + ' ' + q.n + ' OF ' + q.of };
    if (!F.both && F.up >= 3 && F.res === 'r' && first('row')) return { s: 'EACH HIT IN A ROW IS BIGGER' };
    return null;
  };

  // ------------------------------------------------------------------ pieces
  // Torn red paper: a blow that draws blood. Made once a size
  function redpaper(g, x, y, w, h, id) {
    var S = R.Soot; w = M.round(w); h = M.round(h);
    g.drawImage(S.keep('hr' + w + ',' + h + ',' + id, function () {
      return S.from(w, h, function (X, Y) {
        var d = M.min(X - S.big1(Y, id, 7) * 2.6, w - 1 - X - S.big1(Y, id + 5, 6) * 2.6, Y - S.big1(X, id + 9, 9) * 2.2, h - 1 - Y - S.big1(X, id + 14, 8) * 2.2), s = S.st(X + id * 23, Y * 2 + id * 31); if (d < 0) return -1;
        return d < 1 ? 2 : s > 0.96 ? 5 : s < 0.16 ? 3 : 4;
      });
    }).get(1), M.round(x), M.round(y));
  }
  function red(g, x, y, w, h, id) { R.Soot.stroke(g, x, y, w, h, 1, 4, id, false, true); }      // a short red stroke behind a sign
  function pips(g, x, y, n, c, w, h, gap) { for (var i = 0; i < n; i++) R.D.rect(g, x + i * (w + (gap || 1)), y, w, h, c); }
  function sword(g, x, y, c, hilt) { var D = R.D; D.rect(g, x + 1, y, 1, 11, c); D.rect(g, x, y + 7, 3, 1, hilt); D.rect(g, x + 1, y + 10, 1, 1, hilt); }
  function arrow(g, x, y, l, c) { R.D.rect(g, x, y - 1, l - 4, 2, c); R.D.poly(g, [x + l - 5, y - 4, x + l, y, x + l - 5, y + 4], c); }

  // Small drawings, about 22 x 20 at z 1, each made once. bl: the blade's colour, u 0..1: how far it has moved
  function blade(g, x0, y0, x1, y1, z, c) { var D = R.D, l = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), a = (x1 - x0) / l, b = (y1 - y0) / l, hx = x1 - a * 4 * z, hy = y1 - b * 4 * z; D.line(g, x0, y0, x1, y1, c, 1.6 * z); D.line(g, hx - b * 3 * z, hy + a * 3 * z, hx + b * 3 * z, hy - a * 3 * z, c, 1.5 * z); }      // from point to pommel
  function mask(g, z, x, y) { var D = R.D; D.rect(g, (x - 1) * z, (y - 1) * z, 8 * z, 9 * z, INK); D.rect(g, x * z, y * z, 6 * z, 5 * z, WHITE); D.rect(g, (x + 1) * z, (y + 5) * z, 4 * z, 2 * z, WHITE); D.rect(g, (x + 1) * z, (y + 2) * z, 1.4 * z, 2 * z, INK); D.rect(g, (x + 4) * z, (y + 2) * z, 1.4 * z, 2 * z, INK); }
  function body(g, z, c, q) { R.D.poly(g, q.map(function (v) { return v * z; }), c); }
  var LYING = [0, 20, 1, 15, 8, 13, 16, 15, 23, 18, 23, 20], DRAW = {
    // bent over, a sword leaves his back
    out: function (g, z, c, u) { var q = u * 2; body(g, z, INK, [0, 20, 3, 14, 3, 8, 7, 3, 13, 4, 18, 9, 21, 20]); mask(g, z, 1, 7); blade(g, (12 + q) * z, (9 - q) * z, (21 + q) * z, (0 - q) * z, z, c); },
    // on his back, an arrow into the ground
    down: function (g, z, c, u) { var D = R.D, q = u * 1.5; body(g, z, INK, LYING); mask(g, z, 1, 12); D.rect(g, 11 * z, (0 + q) * z, 4 * z, 5 * z, c); body(g, z, c, [8, 5 + q, 18, 5 + q, 13, 11 + q]); },
    // on the ground, and a sword comes out all the same
    lie: function (g, z, c, u) { var q = u * 2; body(g, z, INK, LYING); mask(g, z, 1, 12); blade(g, 14 * z, (15 - q) * z, 14 * z, (1 - q) * z, z, c); },
    // he stands, a sword points at him
    into: function (g, z, c, u) { var q = u * 2; body(g, z, INK, [12, 20, 13, 11, 12, 3, 16, 0, 21, 3, 20, 10, 22, 20]); mask(g, z, 13, 2); blade(g, (12 + q) * z, 14 * z, (0 + q) * z, 14 * z, z, c); },
    // you stand, his sword points at you
    you: function (g, z, c, u) { var D = R.D, q = u * 2; body(g, z, INK, [0, 20, 1, 11, 0, 5, 4, 0, 9, 3, 10, 10, 11, 20]); body(g, z, P.wood[4], [1, 19, 2, 11, 1, 5, 4, 1, 8, 4, 9, 10, 10, 19]); D.rect(g, 4 * z, 4 * z, 5 * z, 5 * z, INK); D.rect(g, 5 * z, 5 * z, 4 * z, 3 * z, WHITE); D.rect(g, 6 * z, 6 * z, z, z, INK); blade(g, (10 - q) * z, 14 * z, (24 - q) * z, 14 * z, z, c); }
  };
  function pic(g, id, x, y, z, c) {
    var u = M.floor(R.Engine.real * 3) & 1;
    g.drawImage(R.Soot.keep('hp' + id + z + ',' + c + u, function () { var v = document.createElement('canvas'), q; v.width = M.ceil(27 * z); v.height = M.ceil(25 * z); q = v.getContext('2d'); q.translate(0, M.round(4 * z)); DRAW[id](q, z, c, u); return v; }), M.round(x), M.round(y - 4 * z));
  }
  U.pic = pic;

  // What a red blow of his takes on top, if he holds one
  function hurts(F) { return F.arm && !F.held && KS.some(function (k) { return F.his.indexOf(k) >= 0 && R.Hunt.seen(F)[k] > 0; }) ? F.arm : 0; }
  // ------------------------------------------------------------------ above
  U.top = function (g, sc) {
    var D = R.D, S = R.Soot, L = U.layout(), F = sc.view, y = L.top, i, k, x, n, m, h = R.Hunt.seen(F), a, w, hot, wait; S.slab(g, 0, y + L.topH, false);
    if (F.both) {
      S.head(g, 'p', 8, y + 10); T(g, 'YOU', 16, y + 4, BONE); for (i = 0; i < F.mineAll; i++) { a = i < F.mineAll - F.mine; sword(g, 38 + i * 7, y + 1, a ? WHITE : DEEP, a ? HOT : DEEP); }
      S.head(g, 'r', 172, y + 11); T(g, 'HIM', 164, y + 4, BONE, 'right'); for (i = 0; i < F.all; i++) { a = i < F.all - F.swords; sword(g, 139 - i * 7, y + 1, a ? WHITE : DEEP, a ? HOT : DEEP); }
    } else {
      S.head(g, 'p', 8, y + 10); m = M.max(F.max, F.hp); w = M.min(6, M.floor(76 / m)); a = F.hp - R.Hunt.weight(F); n = a - hurts(F);
      for (i = 0; i < m; i++) D.rect(g, 16 + i * w, y + 2, w - 1, 8, i >= F.hp ? i < sc.lag ? RED : DEEP : i >= a && sc.picking && on(0.7) ? RED : i >= n && sc.picking && on(0.7) ? ASH : WHITE);
      T(g, 'PULL OUT', 173 - F.all * 7, y + 4, GREY, 'right'); for (i = 0; i < F.all; i++) sword(g, 177 - F.all * 7 + i * 7, y + 1, i < F.swords ? WHITE : DEEP, i < F.swords ? HOT : DEEP);
    }
    y += 17; T(g, 'HE HOLDS', 3, y + 4, GREY); wait = F.both && sc.clockLeft < 1 && !R.Hunt.fades(F) ? KS.filter(function (q) { return F.r.hand[q] > 0 && F.his.indexOf(q) < 0; })[0] : null;
    for (i = 0; i < 3; i++) {
      k = KS[i]; x = 60 + i * (F.dark ? 33 : 40); n = h[k]; hot = F.his.indexOf(k) >= 0 && F.r.hand[k] > 0;
      if (hot) red(g, x - 5, y - 1, 39, 14, i); else if (wait === k) D.rect(g, x - 4, y + 12, M.round(36 * M.max(0, 1 - sc.clockLeft)), 2, RED);      // the red that comes over it while you wait
      S.sign(g, k, x, y + 1, 11, !n ? DEEP : hot ? WHITE : BONE); if (n > 2) { D.rect(g, x + 14, y + 2, 2, 8, BONE); S.cuts(g, x + 18, y + 2, 2, 8, BONE, DEEP, 2); } else S.cuts(g, x + 15, y + 2, n, 8, hot ? WHITE : BONE, DEEP, 3);
    }
    for (i = 0; i < h.q; i++) { D.rect(g, 159 + i * 10, y + 1, 9, 11, BONE); T(g, '?', 161 + i * 10, y + 3, INK); }
  };

  // ------------------------------------------------------------------ below
  function rects(L, F) { return [{ k: 'S', x: 1, w: 59 }, { k: 'G', x: 60, w: 60 }, { k: 'F', x: 120, w: 59 }].map(function (b) { b.y = L.cards; b.h = L.cardH + (F.both ? 18 : 0); return b; }); }
  // Which of his blows this one beats, which beat it, which end in both being hit
  U.fate = function (F, k) { var N = R.Hunt, t = N.tie(F, k), o = [['BEATS', [N.BEATS[k]]], ['LOSES', [N.ANS[k]]]]; if (t === 'p') o[0][1].push(k); else if (t === 'r') o[1][1].push(k); else o.push(['BOTH', [k]]); return o; };
  U.can = function (F, k) { var h = R.Hunt.seen(F); return h.q > 0 || U.fate(F, k).some(function (q) { return q[0] !== 'LOSES' && q[1].some(function (z) { return h[z] > 0; }); }); };
  // What it does to him when it lands: a drawing, or a small piece of a bar
  function effect(g, F, k, x, y, c) {
    var D = R.D, o = R.Hunt.isOpen(F, k), w = R.Hunt.weight(F), i;
    if (!U.can(F, k)) { T(g, 'NO', x + 13, y + 3, c, 'center'); T(g, 'WIN', x + 13, y + 12, c, 'center'); return; }
    if (F.held) pic(g, o ? 'lie' : 'out', x, y, 1, o && c !== INK ? WHITE : RED);
    else if (o) pic(g, F.both ? 'into' : F.grip ? 'down' : 'out', x, y, 1, c === INK ? RED : WHITE);
    else if (F.both) { if (F.his.indexOf(k) < 0) { R.Soot.head(g, 'r', x + 6, y + 14); red(g, x + 9, y + 4, 14, 13, 5); R.Soot.sign(g, k, x + 11, y + 6, 9, WHITE); } }      // it gives him that kind in red
    else if ((F.up || 0) > 0) { T(g, 'HIS', x + 7, y + 3, c, 'center'); T(g, 'HIT', x + 7, y + 12, c, 'center'); D.rect(g, x + 18, y + 3, 3, 9, RED); D.poly(g, [x + 15, y + 12, x + 24, y + 12, x + 19.5, y + 18], RED); }      // his hit goes down again
    else if (F.hp < F.max + 4) { T(g, 'LIFE', x + 13, y + 3, c, 'center'); T(g, '+1', x + 13, y + 12, c, 'center'); }
  }
  function row(g, F, q, x, y, ink, card) {
    var D = R.D, S = R.Soot, h = R.Hunt.seen(F), i, z, X, n, hot, c; T(g, q[0], x + 5, y + 2, ink ? BONE : INK);
    for (i = 0; i < q[1].length; i++) {
      z = q[1][i]; X = x + 35 + i * 10; n = h[z]; hot = q[0] !== 'BEATS' && F.his.indexOf(z) >= 0 && F.r.hand[z] > 0; c = n || h.q ? ink ? WHITE : INK : ink ? GREY : P.bone[2];
      if (hot) { D.rect(g, X, y - 1, 10, 14, RED); D.rect(g, X - 1, y, 12, 12, RED); c = WHITE; }
      S.sign(g, z, X, y, 9, c); if (n) pips(g, X + (n > 2 ? 0 : 2), y + 10, n, c, 2, 2); else if (h.q) T(g, '?', X + 3, y + 7, ink ? BONE : DEEP); else D.line(g, X - 1, y - 1, X + 9, y + 9, ink ? HOT : RED, 1);
    }
  }
  U.hand = function (g, sc) {
    var D = R.D, S = R.Soot, L = U.layout(), F = sc.view, bs = rects(L, F), i, j, b, n, dn, hot, y, z, s, q, dy = sc.slide || 0, fg, w = R.Hunt.weight(F), x, dull, at = null, u, e, o, slow, sg;
    g.save(); if (dy) g.translate(0, dy);
    S.slab(g, L.y + 1, 400, true); q = sc.strip; dull = sc.clockLeft < 1 ? R.Hunt.fades(F) : null; slow = sc.clockLeft < 1 && !dull;
    for (i = 0; i < 3; i++) {
      b = bs[i]; n = F.p.hand[b.k]; dn = sc.pressed === b.k && n > 0; hot = n > 0 && R.Hunt.isOpen(F, b.k); y = b.y + (dn ? 2 : 0); fg = !n ? DEEP : dn ? BONE : hot ? WHITE : INK; z = b.h - (F.both ? 42 : 28) >= 53 ? 26 : 20;
      sg = null; if (hot && !dn) { if (dull === b.k) { S.paper(g, b.x, y, b.w, b.h, 20 + i, { deep: 2 }); u = M.round(b.h * M.max(0, 1 - sc.clockLeft)); g.save(); g.beginPath(); g.rect(b.x, y + u, b.w, b.h); g.clip(); redpaper(g, b.x, y, b.w, b.h, 20 + i); g.restore(); sg = u > 16 ? INK : WHITE; if (u > z + 14) fg = INK; } else redpaper(g, b.x, y, b.w, b.h, 20 + i); }      // the red runs out of it while you wait
      else S.paper(g, b.x, y, b.w, b.h, 20 + i, { kind: !n ? 1 : dn ? 2 : 0, deep: 2 });
      if (q && q.at === b.k) at = b;
      S.sign(g, b.k, b.x + 5, y + 5, z, sg === null ? fg : sg); if (n) effect(g, F, b.k, b.x + 32, y + 5 + ((z - 20) >> 1), sg === null ? fg : sg);
      y += z + 7; T(g, NAME[b.k], b.x + 5, y, fg); if (n) S.cuts(g, b.x + 43, y - 1, n, 8, fg, dn ? DEEP : hot ? DARKRED : ASH, 3); y += 10; if (!n) continue;
      s = U.fate(F, b.k); j = M.min(17, M.floor((b.y + b.h - 3 - y) / s.length)); if (hot || dn) S.stroke(g, b.x + 1, y - 1, b.w - 4, j * s.length + 1, dn ? 0 : 1, dn ? 0 : 1, 14 + i, false, true);
      s.forEach(function (o, m) { row(g, F, o, b.x, y + m * j + ((j - 13) >> 1) + 1, hot || dn); });
    }
    // one sentence at a time: this one waits until what just happened has been read (sc.lineT)
    if (q && !sc.line) {
      if (at) { x = M.max(58, M.min(122, at.x + 29)); red(g, x - 57, L.strip - 3, 114, 14, 6); T(g, q.s, x, L.strip + 1, WHITE, 'center'); x = at.x + 29; i = on(0.5) ? 2 : 0; D.poly(g, [x - 9, L.strip + 9 + i, x + 9, L.strip + 9 + i, x, L.strip + 19 + i], INK); D.poly(g, [x - 7, L.strip + 10 + i, x + 7, L.strip + 10 + i, x, L.strip + 17 + i], WHITE); }
      else { x = (R.Font.width(q.s) + 17) >> 3 << 3; S.paper(g, (180 - x) >> 1, L.strip - 2, x, 15, 12, { deep: 1.4 }); T(g, q.s, 90, L.strip + 2, q.hot ? DARKRED : INK, 'center'); }
    }
    // the last row: RUN, and how much of you his next hit takes. The piece that waiting adds fills while you wait
    if (!F.both) {
      x = F.roadMax ? 108 : 2;
      if (F.roadMax) { i = F.road > 0 && !F.held; dn = sc.pressed === 'run' && i; S.paper(g, 1, L.more + (dn ? 1 : 0), 106, L.moreH, 50, { kind: dn ? 2 : i ? 0 : 1, deep: 1.6 }); fg = dn ? BONE : i ? INK : DUST; y = L.more + 5 + (dn ? 1 : 0); T(g, 'RUN', 7, y, fg); if (F.road) S.cuts(g, 29, y - 1, F.road, 9, fg, i ? ASH : DEEP, 3); s = F.held ? 'NOT NOW' : !F.road ? 'NO MORE' : F.open.length ? 'LOSE RED' : 'HE MISSES'; T(g, s, 102, y, i && F.open.length ? dn ? HOT : DARKRED : fg, 'right'); }
      e = hurts(F); s = w >= F.hp ? 'KILLS' : ''; if (e && !s && w + e >= F.hp) { s = 'KILLS'; o = 'RED'; } else o = 'HIT'; n = R.Font.width('HIS ' + o) + 4 + (s ? R.Font.width(s) : 0); i = s ? 0 : w + e; j = i > 5 ? 2 : 4; n += i * (j + 1) + (slow && !s ? j + 1 : 0); if (F.roadMax && s) { T(g, (o === 'RED' ? 'RED HIT' : 'ANY HIT') + ' KILLS', 144, L.more + 5, HOT, 'center'); }
      else { y = L.more + 5; x = M.round(x + (179 - x - n) / 2); T(g, 'HIS ' + o, x, y, GREY); x += R.Font.width('HIS ' + o) + 4; if (s) T(g, s, x, y, HOT); else { pips(g, x, y - 1, w, RED, j, 9); for (i = 0; i < e; i++) { D.rect(g, x + (w + i) * (j + 1), y - 1, j, 9, RED); D.rect(g, x + (w + i) * (j + 1) + 1, y, j - 2, 7, INK); } if (slow) { x += (w + e) * (j + 1); D.rect(g, x, y - 1, j, 9, DEEP); u = M.round(9 * M.min(1, 1 - sc.clockLeft)); D.rect(g, x, y + 8 - u, j, u, HOT); } } }
    }
    g.restore();
  };
  U.rows = function (s) { var ls = R.Font.width(s) <= 168 ? [s] : [], q = s.split('. '), i; if (!ls.length) for (i = 0; i < q.length; i++) ls = ls.concat(R.Font.wrap(q[i], 168)); return ls; };
  U.line = function (g, sc, y, c) {
    var ls = U.rows(sc.line), i, w, n = ls.length; c = c === 18 ? HOT : WHITE;
    for (i = 0; i < n; i++) { w = M.min(180, (R.Font.width(ls[i]) + 27) >> 3 << 3); R.Soot.stroke(g, (180 - w) >> 1, y - (n - i) * 11 - 1, w, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < n; i++) T(g, ls[i], 90, y - (n - i) * 11 + 2, c, 'center');
  };

  // ------------------------------------------------------------------ the last sword is in your hand: three rows, each a deed
  var ROWS = [['S', 'THROUGH THE MASK'], ['G', 'INTO THE GROUND'], ['F', 'INTO HIS HAND']];
  U.endH = 118;
  function erects() { var b = U.layout().bottom; return ROWS.map(function (q, i) { return { k: q[0], s: q[1], x: 2, y: b - 114 + i * 38, w: 176, h: 37 }; }); }
  U.ending = function (g, sc) {
    var S = R.Soot, rs = erects(), i, b, dn, y, h; S.slab(g, rs[0].y - 4, 400, true);
    for (i = 0; i < 3; i++) { b = rs[i]; dn = sc.pressed === b.k; y = b.y + (dn ? 1 : 0); S.paper(g, b.x, y, b.w, b.h, 60 + i, { kind: dn ? 2 : 0, deep: 3 }); S.sign(g, b.k, b.x + 8, y + 7, 22, dn ? BONE : INK); h = S.fit(b.s, 14, 134); S.big(g, b.s, b.x + 38, y + 18 - (h >> 1), h, dn ? WHITE : INK); }
  };
  U.hit = function (sc, x, y) {
    var L, i, bs;
    if (sc.choosing) { bs = erects(); for (i = 0; i < 3; i++) if (y >= bs[i].y && y < bs[i].y + bs[i].h + 1) return bs[i].k; return null; }
    if (!sc.picking || sc.cardLines) return null; L = U.layout(); bs = rects(L, sc.view);
    if (y >= L.cards - 2 && y < bs[0].y + bs[0].h) { i = x < 60 ? 0 : x < 120 ? 1 : 2; return sc.view.p.hand[bs[i].k] > 0 ? bs[i].k : null; }
    if (y >= L.more - 1 && R.Hunt.mayRun(sc.view, 'p')) return 'run';
    return null;
  };

  // ------------------------------------------------------------------ rule cards: a heading, one picture, at most two short sentences
  function mini(g, k, x, y, c) { if (c === 'r') redpaper(g, x, y, 22, 26, 90); else { R.D.rect(g, x, y, 22, 26, INK); R.Soot.paper(g, x + 1, y + 1, 20, 24, 91, { deep: 1 }); } R.Soot.sign(g, k, x + 4, y + 6, 14, c === 'r' ? WHITE : INK); }
  function six(g, x, y) { var i; for (i = 0; i < 3; i++) { R.Soot.sign(g, KS[i], x + i * 26, y, 12, INK); R.Soot.cuts(g, x + 14 + i * 26, y + 1, 2, 9, INK, ASH, 2); } }
  var PIC = U.PIC = {      // each 160 x 46 around x, from y
    road: function (g, x, y) { pic(g, 'you', x - 74, y + 6, 1.6, RED); R.Soot.sign(g, 'G', x - 51, y, 14, RED); arrow(g, x - 35, y + 24, 16, INK); mini(g, 'G', x - 14, y + 11, 'r'); arrow(g, x + 13, y + 24, 16, INK); pic(g, 'out', x + 36, y + 6, 1.6, RED); },
    city: function (g, x, y) { var i; mini(g, 'S', x - 78, y + 10, 'w'); arrow(g, x - 53, y + 23, 12, INK); mask(g, 2, x / 2 - 18, y / 2 + 7); red(g, x - 20, y + 13, 24, 20, 9); R.Soot.sign(g, 'S', x - 15, y + 16, 14, WHITE); R.D.rect(g, x + 14, y + 4, 1, 40, ASH); i = 1 - R.Engine.real % 2.4 / 2.4; mini(g, 'G', x + 42, y + 10, 'w'); g.save(); g.beginPath(); g.rect(x + 40, y + 10 + 26 * (1 - i), 28, 26); g.clip(); mini(g, 'G', x + 42, y + 10, 'r'); g.restore(); },
    hands: function (g, x, y) { mini(g, 'F', x - 78, y + 10, 'r'); arrow(g, x - 53, y + 23, 11, INK); pic(g, 'down', x - 39, y + 8, 1.3, RED); arrow(g, x - 6, y + 23, 11, INK); R.Soot.sign(g, KS[M.floor(R.Engine.real * 2) % 3], x + 9, y + 16, 14, INK); arrow(g, x + 27, y + 23, 11, INK); pic(g, 'lie', x + 43, y + 8, 1.3, RED); },
    dark: function (g, x, y) { var S = R.Soot, i, k = M.floor(R.Engine.real / 0.9) % 3; T(g, 'HE HOLDS', x - 74, y + 3, INK); for (i = 0; i < 4; i++) S.sign(g, 'SGGF'[i], x - 20 + i * 15, y, 12, INK); for (i = 0; i < 2; i++) { R.D.rect(g, x + 42 + i * 15, y - 1, 12, 14, INK); T(g, '?', x + 48 + i * 15, y + 3, WHITE, 'center'); } T(g, 'YOU', x - 74, y + 30, INK); for (i = 0; i < 3; i++) mini(g, KS[i], x - 34 + i * 27, y + 19, i === k ? 'r' : 'w'); },
    turn: function (g, x, y) { mini(g, 'S', x - 78, y + 11, 'r'); arrow(g, x - 52, y + 24, 12, INK); pic(g, 'into', x - 36, y + 6, 1.5, RED); pic(g, 'you', x + 3, y + 6, 1.5, RED); R.D.rect(g, x, y + 4, 1, 40, ASH); g.save(); g.translate(x + 52, y + 24); g.scale(-1, 1); arrow(g, 0, 0, 12, INK); g.restore(); red(g, x + 56, y + 14, 22, 20, 9); R.Soot.sign(g, 'F', x + 60, y + 17, 14, WHITE); },
    hand: function (g, x, y) { R.Soot.sign(g, 'F', x - 72, y + 15, 14, INK); R.Soot.cuts(g, x - 55, y + 16, 1, 11, INK, ASH, 3); arrow(g, x - 38, y + 22, 18, INK); six(g, x - 10, y + 16); }
  };
  // Who beats whom: three signs in a ring
  U.ring = function (g, x, y, c, soft) {
    var S = R.Soot, D = R.D; S.sign(g, 'S', x - 62, y, 22, c); S.sign(g, 'F', x + 40, y, 22, c); S.sign(g, 'G', x - 11, y + 27, 22, c); T(g, 'STRIKE', x - 51, y + 25, c, 'center'); T(g, 'FEINT', x + 51, y + 25, c, 'center'); T(g, 'GUARD', x, y + 51, c, 'center'); T(g, 'BEATS', x, y, soft, 'center');
    function A(a, b, p, d) { var l = M.sqrt((p - a) * (p - a) + (d - b) * (d - b)), u = (p - a) / l, v = (d - b) / l; D.line(g, x + a, y + b, x + p - u * 5, y + d - v * 5, c, 2.4); D.poly(g, [x + p, y + d, x + p - u * 8 - v * 5, y + d - v * 8 + u * 5, x + p - u * 8 + v * 5, y + d - v * 8 - u * 5], c); }
    A(-34, 12, 35, 12); A(40, 35, 16, 43); A(-16, 43, -40, 35);
  };
  U.cardRows = function (lines) { var out = [], i; for (i = 1; i < lines.length; i++) { out = out.concat(R.Font.wrap(lines[i], 150)); if (i < lines.length - 1) out.push(null); } return out; };
  U.card = function (g, lines) {
    var E = R.Engine, S = R.Soot, out = U.cardRows(lines), z = S.fit(lines[0], 18, 146, 8), p = PIC[lines.pic] || R.Shows && R.Shows.pic(lines), ph = PIC[lines.pic] ? 56 : 68, h = z + 24 + (p ? ph + 2 : 0), i, y, yy = 0;
    for (i = 0; i < out.length; i++) h += out[i] ? 10 : 5; y = M.max(36, M.round((E.H - U.panelH - h) / 2) + 14); S.stroke(g, -4, y - 5, 190, h + 14, 0, 0, 33, false, true); S.paper(g, 4, y, 172, h, 32, { deep: 4 });
    S.big(g, lines[0], 90, y + 9, z, INK, { align: 'center' }); y += z + 18; if (p) { p(g, 90, y); y += ph; }
    for (i = 0; i < out.length; i++) { if (out[i]) T(g, out[i], 90, y + yy, INK, 'center'); yy += out[i] ? 10 : 5; }
    y += yy + 3; S.stroke(g, 68, y + 1, 44, 13, 0, 0, 5, false, true); if (on(1.4)) T(g, 'TAP', 90, y + 4, WHITE, 'center');
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
