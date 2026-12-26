// SHOW ME MY RIVAL 2.0 - what the Hunt shows besides the fight. Few things, each a fact of the rule.
//   R.HuntUI.top(g, sc)    your health, the swords still to pull (last stage: the swords in both), his six blows
//   R.HuntUI.hand(g, sc)   the file on him, your three blows, RUN
//   R.HuntUI.ending(g, sc) the three things you can do with the last sword
// Every place a thumb can press comes from the function that draws it: R.HuntUI.hit(sc, x, y).
(function (R) {
  'use strict';
  var U = R.HuntUI = {}, INK = 1, BONE = 10, DIM = 5, SOFT = 7, EDGE = 4, BACK = 2, RED = 18, BLOOD = 16, HOT = 21, WHITE = 23, KS = ['S', 'G', 'F'];
  var NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  U.HE = { open: 'ON NEW HANDS HE ', hurt: 'WHEN HIT, HE ', hit: 'AFTER HITTING YOU HE ' };                      // what he has done in this moment before
  U.YOU = { open: 'ON NEW HANDS YOU ', hurt: 'AFTER HITTING HIM YOU ', hit: 'WHEN HIT, YOU ', miss: 'AFTER RUNNING YOU ', tie: 'AFTER A TIE YOU ' };      // and what you have
  U.DOES = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function T(g, s, x, y, c, a, k) { R.Font.draw(g, s, Math.round(x), Math.round(y), c, { align: a || 'left', scale: k || 1 }); }
  U.T = T;
  function box(g, x, y, w, h, c, e) { R.D.rect(g, x, y, w, h, e); R.D.rect(g, x + 1, y + 1, w - 2, h - 2, c); }
  function tallies(g, x, y, n, c, all) { for (var i = 0; i < (all || 2); i++) R.D.rect(g, x + i * 5, y + (i < n ? 0 : 5), 3, i < n ? 7 : 2, i < n ? c : EDGE); }
  U.layout = function () { var E = R.Engine, b = E.H - Math.min(10, E.safe.bottom || 0), more = Math.max(0, Math.min(18, Math.round((E.H - 320) * 0.3))), h = U.panelH = 116 + more; return { top: E.safe.top || 0, topH: 31, y: b - h, strip: b - h + 4, cards: b - h + 24, cardH: 68 + more, more: b - 21, moreH: 18, bottom: b }; };

  function sword(g, x, y, c, hilt) { R.D.rect(g, x + 1, y, 1, 10, c); R.D.rect(g, x, y + 7, 3, 1, hilt); }
  U.top = function (g, sc) {
    var D = R.D, L = U.layout(), F = sc.view, y = L.top, i, k, x, n, h = R.Hunt.seen(F), a, b, on;
    D.rect(g, 0, 0, 180, y + L.topH, INK);
    if (F.both) {
      T(g, 'IN YOU', 4, y + 4, BONE); for (i = 0; i < F.mineAll; i++) { on = i < F.mineAll - F.mine; sword(g, 40 + i * 7, y + 1, on ? WHITE : EDGE, on ? HOT : EDGE); }
      T(g, 'IN HIM', 176, y + 4, RED, 'right'); for (i = 0; i < F.all; i++) { on = i < F.all - F.swords; sword(g, 137 - i * 7, y + 1, on ? WHITE : EDGE, on ? HOT : EDGE); }
    } else {
      a = Math.min(76, Math.round(76 * F.hp / F.max)); b = Math.min(76, Math.round(76 * Math.max(F.hp, sc.lag) / F.max));
      D.rect(g, 3, y + 2, 78, 8, EDGE); D.rect(g, 4, y + 3, 76, 6, INK); D.rect(g, 4, y + 3, b, 6, BLOOD); D.rect(g, 4, y + 3, a, 6, BONE); T(g, String(F.hp), 85, y + 3, F.hp <= R.Hunt.weight(F) ? HOT : BONE);
      T(g, 'PULL OUT', 174 - F.all * 7, y + 3, 6, 'right'); for (i = 0; i < F.all; i++) sword(g, 177 - F.all * 7 + i * 7, y + 1, i < F.swords ? WHITE : EDGE, i < F.swords ? HOT : EDGE);
    }
    y += 16; T(g, F.dark && h.q ? 'HE HOLDS' : 'HE HOLDS', 4, y + 4, 6);
    for (i = 0; i < 3; i++) {
      k = KS[i]; x = 60 + i * (F.dark ? 34 : 40); n = h[k]; on = F.both && F.his.indexOf(k) >= 0 && F.r.hand[k] > 0;
      if (on) { D.rect(g, x - 3, y, 36, 14, HOT); D.rect(g, x - 2, y + 1, 34, 12, INK); }
      D.icon(g, k, x + 1, y + 3, n ? on ? HOT : BONE : EDGE); tallies(g, x + 13, y + 3, n, on ? HOT : RED, F.dark ? 3 : 2);
    }
    for (i = 0; i < h.q; i++) { D.rect(g, 161 + i * 9, y + 3, 7, 8, EDGE); T(g, '?', 165 + i * 9, y + 3, HOT, 'center'); }
  };

  function rects(L) { return [{ k: 'S', x: 2, w: 58 }, { k: 'G', x: 61, w: 58 }, { k: 'F', x: 120, w: 58 }].map(function (b) { b.y = L.cards; b.h = L.cardH; return b; }); }
  // One fact about a blow, the one that matters; and who lands it if he throws the same.
  function fact(F, k) {
    var o = R.Hunt.isOpen(F, k);
    if (!U.can(F, k)) return ['NO CHANCE', false];
    if (F.held) return o ? ['OUT + DOWN', true] : ['SWORD OUT', false];
    if (F.both) return o ? ['SWORD IN', true] : F.his.indexOf(k) >= 0 ? ['NOTHING', false] : ['ARMS HIM', false];
    return o ? [F.grip ? 'HE FALLS' : 'HURTS HIM', true] : [(F.up || 0) > 0 ? 'STOPS HIM' : F.hp < F.max + 4 ? '+1 HEALTH' : 'NOTHING', false];
  }
  // Is there a blow of his that this one beats, or a tie that is yours?
  U.can = function (F, k) { var h = R.Hunt.seen(F); return h.q > 0 || h[R.Hunt.BEATS[k]] > 0 || h[k] > 0 && R.Hunt.tie(F, k) !== 'r'; };
  function same(F, k) { var h = R.Hunt.seen(F), t; if (!(h[k] > 0) && !h.q) return ['NO TIE', false]; if (F.both) { var a = R.Hunt.isOpen(F, k), b = F.his.indexOf(k) >= 0; return b && F.mine < 2 ? ['TIE: DEATH', false] : [a && b ? 'TIE: BOTH' : a ? 'TIE: YOURS' : b ? 'TIE: HIS' : 'TIE: NONE', a && !b]; } t = R.Hunt.tie(F, k); return [t === 'p' ? 'TIE: YOURS' : 'TIE: HIS', t === 'p']; }
  U.hand = function (g, sc) {
    var D = R.D, L = U.layout(), F = sc.view, bs = rects(L), i, b, n, dn, f, hot, dy = sc.slide || 0, c, fg, s, on, w = R.Hunt.weight(F), x;
    g.save(); if (dy) g.translate(0, dy);
    D.rect(g, 0, L.y, 180, 400, INK); D.rect(g, 0, L.y, 180, 1, EDGE);
    if (sc.strip) { T(g, sc.strip[0], 90, L.strip, HOT, 'center'); T(g, sc.strip[1], 90, L.strip + 9, SOFT, 'center'); }
    else if (F.held) T(g, 'HE IS DOWN. LAND ANYTHING', 90, L.strip + 4, HOT, 'center');
    for (i = 0; i < 3; i++) {
      b = bs[i]; n = F.p.hand[b.k]; dn = sc.pressed === b.k && n > 0; f = fact(F, b.k); hot = n && f[1]; c = !n ? BACK : dn ? INK : hot ? RED : BONE; fg = !n ? EDGE : dn ? BONE : hot ? WHITE : INK;
      if (n && !dn) D.rect(g, b.x + 1, b.y + 2, b.w, b.h - 1, EDGE);
      box(g, b.x, b.y + (dn ? 1 : 0), b.w - 1, b.h - 2, c, n ? INK : EDGE);
      D.icon(g, b.k, b.x + 6, b.y + 8, fg, 3); tallies(g, b.x + 40, b.y + 13, n, fg);
      T(g, NAME[b.k], b.x + 28, b.y + 36, fg, 'center'); T(g, n ? f[0] : 'SPENT', b.x + 28, b.y + 47, !n ? EDGE : hot ? fg : dn ? SOFT : DIM, 'center');
      if (n) { s = same(F, b.k); T(g, s[0], b.x + 28, b.y + 57 + Math.min(4, (b.h - 68) >> 2), hot ? fg : dn ? SOFT : DIM, 'center'); }
    }
    // the last row: RUN, and what his next hit takes; the red edge runs out while he waits for you
    x = F.roadMax ? 112 : 2;
    if (F.roadMax) { on = F.road > 0 && !F.held; dn = sc.pressed === 'run'; box(g, 2, L.more, 108, L.moreH, dn ? BONE : BACK, on ? 6 : EDGE); T(g, on ? 'RUN (' + F.road + ')' + (F.open.length ? ', LOSE RED' : ': NEW HANDS') : 'NOWHERE TO RUN', 56, L.more + 6, dn ? INK : on ? BONE : DIM, 'center'); }
    var red = F.his.filter(function (q) { return F.r.hand[q] > 0; }); if (F.both) s = red.length > 2 ? 'EVERY BLOW OF HIS IS RED' : red.length ? 'HIS ' + red.map(function (q) { return NAME[q]; }).join(' AND ') + (red.length > 1 ? ' ARE' : ' IS') + ' RED' : 'NONE OF HIS IS RED';
    else s = F.roadMax ? w >= F.hp ? 'HIT KILLS' : 'HIS HIT: ' + w : w >= F.hp ? 'HIS HIT KILLS YOU' : 'HIS HIT TAKES ' + w;
    c = F.both ? red.length : w >= F.hp; T(g, s, x + (178 - x) / 2, L.more + 6, c ? HOT : F.late ? BONE : SOFT, 'center');
    if (sc.clockLeft !== undefined && sc.clockLeft < 1) { D.rect(g, x, L.more + L.moreH, 178 - x, 2, EDGE); D.rect(g, x, L.more + L.moreH, Math.round((178 - x) * Math.max(0, sc.clockLeft)), 2, RED); }
    g.restore();
  };
  U.rows = function (s) { var ls = R.Font.width(s) <= 168 ? [s] : [], q = s.split('. '), i; if (!ls.length) for (i = 0; i < q.length; i++) ls = ls.concat(R.Font.wrap(q[i] + (i < q.length - 1 ? '.' : ''), 168)); return ls; };
  U.line = function (g, sc, y, c) {
    var ls = U.rows(sc.line), i, w; if (sc.picking && ls.length > 2) ls = ls.slice(-2);
    for (i = 0; i < ls.length; i++) { w = R.Font.width(ls[i]) + 8; R.D.rect(g, (180 - w) >> 1, y - (ls.length - i) * 11 - 1, w, 11, c === RED ? RED : INK); T(g, ls[i], 90, y - (ls.length - i) * 11 + 1, c === RED ? WHITE : c, 'center'); }
  };

  // The last sword is in your hand: three rows, each a deed
  var ROWS = [['S', 'THROUGH THE MASK'], ['G', 'INTO THE GROUND'], ['F', 'INTO HIS HAND']];
  U.endH = 118;
  function erects() { var b = U.layout().bottom; return ROWS.map(function (q, i) { return { k: q[0], s: q[1], x: 2, y: b - 114 + i * 38, w: 176, h: 36 }; }); }
  U.ending = function (g, sc) {
    var D = R.D, rs = erects(), i, b, dn; D.rect(g, 0, rs[0].y - 5, 180, 400, INK); D.rect(g, 0, rs[0].y - 5, 180, 1, EDGE);
    for (i = 0; i < 3; i++) { b = rs[i]; dn = sc.pressed === b.k; box(g, b.x, b.y, b.w, b.h, dn ? INK : BONE, dn ? BONE : INK); D.icon(g, b.k, b.x + 10, b.y + 9, dn ? BONE : INK, 2); T(g, b.s, b.x + 40, b.y + 14, dn ? BONE : INK); }
  };
  U.hit = function (sc, x, y) {
    var L, i, bs;
    if (sc.choosing) { bs = erects(); for (i = 0; i < 3; i++) if (y >= bs[i].y && y < bs[i].y + bs[i].h + 2) return bs[i].k; return null; }
    if (!sc.picking || sc.cardLines) return null; L = U.layout(); bs = rects(L);
    if (y >= L.cards - 2 && y < L.cards + L.cardH) { i = x < 60 ? 0 : x < 120 ? 1 : 2; return sc.view.p.hand[bs[i].k] > 0 ? bs[i].k : null; }
    if (y >= L.more - 1 && R.Hunt.mayRun(sc.view, 'p')) return 'run';
    return null;
  };
  // A card: the stage's name, large, and at most two sentences
  U.card = function (g, lines) {
    var E = R.Engine, D = R.D, i, j, w, out = [], h, y, big = R.Font.width(lines[0]) * 2 < 160 ? 2 : 1; for (i = 1; i < lines.length; i++) { w = R.Font.wrap(lines[i], 148); for (j = 0; j < w.length; j++) out.push(w[j]); if (i < lines.length - 1) out.push(null); }
    h = out.length * 10 + 28 + big * 9; y = Math.max(36, Math.round((E.H - U.panelH - h) / 2) + 12); D.rect(g, 6, y, 168, h, INK); D.rect(g, 7, y + 1, 166, h - 2, BONE); D.rect(g, 7, y + 1, 166, 3, RED);
    T(g, lines[0], 90, y + 11, RED, 'center', big); for (i = 0; i < out.length; i++) if (out[i]) T(g, out[i], 90, y + 18 + big * 9 + i * 10, INK, 'center'); D.rect(g, 72, y + h - 6, 36, 13, INK); T(g, 'TAP', 90, y + h - 3, WHITE, 'center');
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
