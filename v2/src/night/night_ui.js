// SHOW ME MY RIVAL 2.0 - what the fortress shows besides the fight. Few things, each a fact of the rule.
//   R.NightUI.top(g, sc)      the ground (steps) or the two healths, and his six blows
//   R.NightUI.hand(g, sc)     what your file says about this moment, your three blows, one more button when there is one
//   R.NightUI.choices(g, sc)  the three things you can do over him
// Every place on the screen a thumb can press comes from the same function that draws it: R.NightUI.hit(sc, x, y).
(function (R) {
  'use strict';
  var U = R.NightUI = {}, INK = 1, BONE = 10, PAPER = 11, DIM = 5, SOFT = 7, EDGE = 4, BACK = 2, RED = 18, BLOOD = 16, GOLD = 22, HOT = 21, WHITE = 23, KS = ['S', 'G', 'F'];
  var NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  // The four situations, in the same words everywhere, whoever is meant.
  U.HE = U.YOU = U.NOW = { open: 'NEW HAND', hurt: 'WHEN HIT', hit: 'AFTER LANDING', low: 'WHEN BEHIND' };
  U.SO = { open: 'NOW HE HAS A NEW HAND', hurt: 'NOW HE WAS HIT', hit: 'NOW HE JUST LANDED ONE', low: 'NOW HE IS BEHIND' };
  U.COPY = { open: 'HE COPIES YOU. NEW HAND NOW', hurt: 'HE COPIES YOU, AND WAS HIT', hit: 'HE COPIES YOU, AND JUST LANDED', low: 'HE COPIES YOU, AND IS BEHIND' };
  function T(g, s, x, y, c, a, k) { R.Font.draw(g, s, Math.round(x), Math.round(y), c, { align: a || 'left', scale: k || 1 }); }
  U.T = T;
  function box(g, x, y, w, h, c, e) { R.D.rect(g, x, y, w, h, e); R.D.rect(g, x + 1, y + 1, w - 2, h - 2, c); }
  U.box = box;
  function tallies(g, x, y, n, c) { for (var i = 0; i < 2; i++) R.D.rect(g, x + i * 5, y + (i < n ? 0 : 5), 3, i < n ? 7 : 2, i < n ? c : EDGE); }
  U.layout = function () { var E = R.Engine, b = E.H - Math.min(10, E.safe.bottom || 0), more = Math.max(0, Math.min(18, Math.round((E.H - 320) * 0.3))), h = U.panelH = 116 + more; return { top: E.safe.top || 0, topH: 30, y: b - h, strip: b - h + 3, cards: b - h + 24, cardH: 68 + more, more: b - 21, moreH: 18, bottom: b }; };

  // ------------------------------------------------------------------ above
  function ground(g, F, y, lag) {
    var D = R.D, all = Math.round(F.p.steps + F.r.steps), w = Math.min(18, Math.floor(118 / all)), x0 = 87 - Math.round(all * w / 2), i, p = F.p.steps;
    for (i = 0; i < all; i++) { var mine = i < p; box(g, x0 + i * w, y + 3, w - 1, 8, mine ? BONE : RED, INK); }
    var m = x0 + p * w - 1; D.rect(g, m - 1, y, 2, 14, WHITE);
    T(g, 'YOU', x0 - 4, y + 4, p <= 2 ? HOT : BONE, 'right'); T(g, 'GATE', x0 + all * w + 4, y + 4, F.r.steps <= 2 ? HOT : 6);
  }
  function bar(g, x, y, w, hp, max, lag, c, dead, right) {
    var D = R.D, a = Math.round(w * Math.max(0, hp) / max), b = Math.round(w * Math.max(0, lag) / max);
    D.rect(g, x - 1, y - 1, w + 2, 8, EDGE); D.rect(g, x, y, w, 6, INK); if (b > a) D.rect(g, right ? x + w - b : x, y, b, 6, dead); D.rect(g, right ? x + w - a : x, y, a, 6, c);
  }
  U.top = function (g, sc) {
    var D = R.D, L = U.layout(), F = sc.view, y = L.top, i, k, x, n;
    D.rect(g, 0, 0, 180, y + L.topH, INK);
    if (F.room === 'nave') ground(g, F, y + 1);
    else {
      bar(g, 4, y + 3, 62, F.p.hp, F.p.max, sc.lag.p, BONE, SOFT); T(g, String(Math.max(0, F.p.hp)), 70, y + 3, BONE);
      if (F.room === 'kiln') { bar(g, 114, y + 3, 62, F.r.hp, F.r.max, sc.lag.r, RED, BLOOD, true); T(g, String(Math.max(0, F.r.hp)), 110, y + 3, RED, 'right'); }
      else { T(g, 'TO PULL OUT', 152, y + 3, BONE, 'right'); for (i = 0; i < 3; i++) { x = 157 + i * 7; D.rect(g, x + 1, y + 1, 1, 10, i < F.swords ? WHITE : EDGE); D.rect(g, x, y + 8, 3, 1, i < F.swords ? HOT : EDGE); } }
    }
    y += 16; T(g, 'HE HOLDS', 4, y + 4, 6);
    for (i = 0; i < 3; i++) {
      k = KS[i]; x = 62 + i * 40; n = F.r.hand[k]; if (F.r.glow.indexOf(k) >= 0) { D.rect(g, x - 3, y, 36, 13, n ? 20 : 14); D.rect(g, x - 2, y + 1, 34, 11, INK); }
      if (F.room === 'hunt' && F.open.indexOf(k) >= 0) { D.rect(g, x - 3, y, 36, 13, WHITE); D.rect(g, x - 2, y + 1, 34, 11, INK); }
      D.icon(g, k, x + 1, y + 3, n ? (F.r.glow.indexOf(k) >= 0 ? GOLD : BONE) : EDGE); tallies(g, x + 13, y + 3, n, F.r.glow.indexOf(k) >= 0 ? GOLD : RED);
    }
  };

  // ------------------------------------------------------------------ below
  function rects(L) { return [{ k: 'S', x: 2, w: 58 }, { k: 'G', x: 61, w: 58 }, { k: 'F', x: 120, w: 58 }].map(function (b) { b.y = L.cards; b.h = L.cardH; return b; }); }
  // What a card says about its blow: one fact, the one that matters most in this room.
  function fact(F, k, bet) {
    var N = R.Night, w, t;
    if (F.room === 'nave') { w = N.push(F, 'p', k, bet); return [w + (w > 1 ? ' STEPS' : ' STEP'), w > 1]; }
    if (F.room === 'kiln' && F.p.glow.indexOf(k) >= 0) return ['FELLS HIM', true];
    if (F.room === 'hunt') return F.open.indexOf(k) >= 0 ? ['HURTS HIM', true] : ['+1 HEALTH', false];
    return ['HITS ' + N.weight(F, 'p'), false];
  }
  // And who lands it if he throws the same.
  function same(F, k) { var t = R.Night.tie(F, k); return !(F.r.hand[k] > 0) ? ['NO TIE', false] : [t === 'p' ? 'TIE: YOURS' : 'TIE: HIS', t === 'p']; }
  U.hand = function (g, sc) {
    var D = R.D, N = R.Night, L = U.layout(), F = sc.view, bs = rects(L), i, b, n, dn, f, c, fg, glow, m, on = sc.picking, dy = sc.slide || 0, w;
    g.save(); if (dy) g.translate(0, dy);
    D.rect(g, 0, L.y, 180, 400, INK); D.rect(g, 0, L.y, 180, 1, EDGE);
    if (sc.strip) { T(g, sc.strip.s, 90, L.strip, sc.strip.c, 'center'); T(g, sc.strip.t, 90, L.strip + 9, sc.strip.d, 'center'); }
    for (i = 0; i < 3; i++) {
      b = bs[i]; n = F.p.hand[b.k]; dn = sc.pressed === b.k && n > 0; glow = F.p.glow.indexOf(b.k) >= 0 || F.room === 'hunt' && F.open.indexOf(b.k) >= 0; c = !n ? BACK : dn ? INK : BONE; fg = !n ? EDGE : dn ? BONE : INK;
      if (n && !dn) D.rect(g, b.x + 1, b.y + 2, b.w, b.h - 1, EDGE);
      box(g, b.x, b.y + (dn ? 1 : 0), b.w - 1, b.h - 2, c, n && glow ? HOT : n ? INK : EDGE); if (n && glow) { D.rect(g, b.x + 1, b.y + 1, b.w - 3, 2, GOLD); D.rect(g, b.x + 1, b.y + b.h - 5, b.w - 3, 2, GOLD); }
      if (n && !on) { /* waiting: the cards stand, the thumb rests */ }
      D.icon(g, b.k, b.x + 6, b.y + 8, fg, 3); tallies(g, b.x + 40, b.y + 13, n, fg);
      T(g, NAME[b.k], b.x + 28, b.y + 36, fg, 'center'); f = n ? fact(F, b.k, sc.bet || (F.now && F.now.bet)) : ['SPENT', false]; T(g, f[0], b.x + 28, b.y + 47, !n ? EDGE : f[1] ? (dn ? GOLD : 16) : dn ? SOFT : DIM, 'center');
      if (n) { f = same(F, b.k); T(g, f[0], b.x + 28, b.y + 57 + Math.min(4, (b.h - 68) >> 2), f[1] ? (dn ? GOLD : 16) : dn ? SOFT : DIM, 'center'); }
    }
    m = sc.more || []; w = m.length ? Math.floor(176 / m.length) : 0;
    for (i = 0; i < m.length; i++) { dn = sc.pressed === m[i].id; var hot = m[i].on; box(g, 2 + i * w, L.more, w - 1, L.moreH, dn ? BONE : hot ? BLOOD : BACK, hot ? HOT : 6); T(g, m[i].s, 2 + i * w + (w >> 1), L.more + 6, dn ? INK : hot ? WHITE : BONE, 'center'); }
    if (!m.length && F.room === 'hunt') T(g, 'A HIT FROM HIM TAKES ' + N.weight(F, 'r'), 90, L.more + 5, SOFT, 'center');
    else if (!m.length && F.room !== 'nave') { T(g, 'A HIT NOW TAKES ' + N.weight(F, 'p') , 90, L.more + 5, SOFT, 'center'); }
    else if (!m.length) T(g, 'ONE KIND LEFT: NEW HANDS', 90, L.more + 5, DIM, 'center');
    g.restore();
  };
  // One or two rows over the panel: what just happened, or what he says.
  U.rows = function (s) { var ls = R.Font.width(s) <= 168 ? [s] : [], q = s.split('. '), i; if (!ls.length) for (i = 0; i < q.length; i++) ls = ls.concat(R.Font.wrap(q[i] + (i < q.length - 1 ? '.' : ''), 168)); return ls; };
  U.line = function (g, sc, y, c) {
    var ls = U.rows(sc.line), i, w; if (sc.picking && ls.length > 2) ls = ls.slice(-1); for (i = 0; i < ls.length; i++) { w = R.Font.width(ls[i]) + 8; R.D.rect(g, (180 - w) >> 1, y - (ls.length - i) * 11 - 1, w, 11, INK); T(g, ls[i], 90, y - (ls.length - i) * 11 + 1, c || BONE, 'center'); }
  };

  // ------------------------------------------------------------------ over him
  U.kneelH = 172;
  function crects() { var E = R.Engine, kn = R.Scenes.nfight.kneel, ks = ['break', 'letup', 'betray'].filter(function (k) { return !kn || kn[k]; }), n = ks.length, b = E.H - Math.min(10, E.safe.bottom || 0), h = Math.max(54, Math.min(60, Math.floor((E.H - 150) / 3))), i, o = []; U.kneelH = n * h + 10; for (i = 0; i < n; i++) o.push({ k: ks[i], x: 3, y: b - (n - i) * (h + 2), w: 174, h: h }); return o; }
  U.choices = function (g, sc) {
    var D = R.D, rs = crects(), i, j, b, c = sc.kneel, dn, ls, col = [RED, 27, 29]; D.rect(g, 0, rs[0].y - 4, 180, 400, INK); D.rect(g, 0, rs[0].y - 4, 180, 1, EDGE);
    for (i = 0; i < rs.length; i++) {
      b = rs[i]; dn = sc.pressed === b.k; if (!dn) D.rect(g, b.x + 1, b.y + 2, b.w, b.h - 1, EDGE); box(g, b.x, b.y + (dn ? 1 : 0), b.w - 1, b.h - 1, dn ? INK : BONE, INK); D.rect(g, b.x + 1, b.y + 1, 3, b.h - 3, col[i]);
      T(g, c[b.k].name, b.x + 9, b.y + 5, dn ? BONE : INK); ls = R.Font.wrap(c[b.k].act, 160).slice(0, 2); for (j = 0; j < ls.length; j++) T(g, ls[j], b.x + 9, b.y + 16 + j * 9, dn ? SOFT : 4);
      ls = R.Font.wrap(c[b.k].price, 160).slice(0, 2); for (j = 0; j < ls.length; j++) T(g, ls[j], b.x + 9, b.y + b.h - 4 - (ls.length - j) * 9, dn ? GOLD : BLOOD);
    }
  };

  U.hit = function (sc, x, y) {
    var L, i, bs, m, w;
    if (sc.choosing) { bs = crects(); for (i = 0; i < bs.length; i++) if (y >= bs[i].y && y < bs[i].y + bs[i].h + 2) return bs[i].k; return null; }
    if (!sc.picking || sc.cardLines) return null; L = U.layout(); bs = rects(L); m = sc.more || []; w = m.length ? 176 / m.length : 1;
    if (y >= L.cards - 2 && y < L.cards + L.cardH) { for (i = 0; i < 3; i++) if (x < bs[i].x + bs[i].w + 1) return sc.view.p.hand[bs[i].k] > 0 ? bs[i].k : null; return sc.view.p.hand.F > 0 ? 'F' : null; }
    if (m.length && y >= L.more - 1) return m[Math.max(0, Math.min(m.length - 1, Math.floor((x - 2) / w)))].id;
    return null;
  };
  // A card of a few lines over the picture. pic: a drawing of its own above the words.
  U.card = function (g, lines, o) {
    o = o || {}; var E = R.Engine, D = R.D, i, j, w, out = [], h, y; for (i = 0; i < lines.length; i++) { w = R.Font.wrap(lines[i], 148); for (j = 0; j < w.length; j++) out.push([w[j], i === 0]); out.push(null); } out.pop();
    h = out.length * 10 + 20 + (o.pic ? 62 : 0); y = Math.round((E.H - U.panelH - h) / 2) + 12; if (o.y) y = o.y; D.rect(g, 8, y + 3, 168, h, INK); box(g, 6, y, 168, h, BONE, INK);
    if (o.pic) o.pic(g, 90, y + 24); for (i = 0; i < out.length; i++) if (out[i]) T(g, out[i][0], 90, y + 10 + i * 10, out[i][1] ? RED : INK, 'center');
    T(g, 'TAP', 90, y + h + 5, WHITE, 'center');
  };
  // Who beats whom, once, as a picture: three signs in a ring
  U.ring = function (g, x, y) {
    var D = R.D, P = [['S', x - 58, y + 6], ['F', x + 36, y + 6], ['G', x - 11, y + 34]], i; for (i = 0; i < 3; i++) { D.icon(g, P[i][0], P[i][1], P[i][2], INK, 2); }
    T(g, 'STRIKE', x - 51, y + 23, INK, 'center'); T(g, 'FEINT', x + 43, y + 23, INK, 'center'); T(g, 'GUARD', x - 4, y + 51, INK, 'center');
    T(g, 'BEATS', x - 4, y + 8, RED, 'center'); D.rect(g, x - 32, y + 18, 58, 1, RED); D.poly(g, [x + 26, y + 15, x + 32, y + 18.5, x + 26, y + 22], RED);
    D.line(g, x + 34, y + 34, x + 16, y + 44, RED, 1); D.poly(g, [x + 18, y + 39, x + 20, y + 46, x + 12, y + 46], RED); D.line(g, x - 18, y + 44, x - 36, y + 34, RED, 1); D.poly(g, [x - 39, y + 38, x - 40, y + 31, x - 32, y + 33], RED);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
