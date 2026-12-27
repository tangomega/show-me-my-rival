// SHOW ME MY RIVAL 2.0 - what the fortress shows besides the fight, on torn paper and in ink (a_soot.js). Few things, each a fact of the rule.
//   R.NightUI.top(g, sc)      the runner with the two of you on it (steps) or the two healths, and his six blows
//   R.NightUI.hand(g, sc)     what your file says about this moment, your three blows, one more button when there is one
//   R.NightUI.choices(g, sc)  the three things you can do over him: the only place of the fight's page that has colour
// Every place on the screen a thumb can press comes from the same function that draws it: R.NightUI.hit(sc, x, y).
(function (R) {
  'use strict';
  var U = R.NightUI = {}, S = R.Soot, M = Math, P = R.Pal.R7, INK = S.INK, BONE = S.BONE, WHITE = S.WHITE, GREY = S.GREY, DUST = S.DUST, DEEP = S.DEEP, HIS = S.HIS, FIRE = P.ember[3], KS = ['S', 'G', 'F'];
  var NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  // The four situations, in the same words everywhere, whoever is meant.
  U.HE = U.YOU = U.NOW = { open: 'NEW HAND', hurt: 'WHEN HIT', hit: 'AFTER LANDING', low: 'WHEN BEHIND' };
  U.SO = { open: 'NOW HE HAS A NEW HAND', hurt: 'NOW HE WAS HIT', hit: 'NOW HE JUST LANDED ONE', low: 'NOW HE IS BEHIND' };
  U.COPY = { open: 'HE COPIES YOU. NEW HAND NOW', hurt: 'HE COPIES YOU, AND WAS HIT', hit: 'HE COPIES YOU, AND JUST LANDED', low: 'HE COPIES YOU, AND IS BEHIND' };
  function T(g, s, x, y, c, a, k) { R.Font.draw(g, s, M.round(x), M.round(y), c, { align: a || 'left', scale: k || 1 }); }
  U.T = T;
  function box(g, x, y, w, h, c, e) { S.paper(g, x, y, w, h, 31, { kind: e === INK || c === BONE || c === 10 ? 0 : 3 }); }
  U.box = box;
  // where he is read from his body (night_watch.js) the panel is lower: he needs the room, and there is less to say
  U.layout = function () { var E = R.Engine, sf = E.sceneName === 'nfight' && R.Scenes.nfight.F, b = E.H - M.min(10, E.safe.bottom || 0), more = M.max(0, M.min(18, M.round((E.H - 320) * 0.3))), h; if (arguments[0] || sf && sf.watch) { h = U.panelH = 84 + more; return { top: E.safe.top || 0, topH: 30, y: b - h, strip: b - h, cards: b - h + 4, cardH: 62 + more, more: b - 16, moreH: 15, bottom: b }; } h = U.panelH = 116 + more; return { top: E.safe.top || 0, topH: 30, y: b - h, strip: b - h + 3, cards: b - h + 24, cardH: 68 + more, more: b - 21, moreH: 18, bottom: b }; };

  // ------------------------------------------------------------------ above
  // The church runner with its steps. Behind each of you lie the steps you still have; between you is the line you fight over.
  var runner = { x: null, real: 0 };
  function ground(g, F, y, sc) {
    var D = R.D, E = R.Engine, all = M.round(F.p.steps + F.r.steps), p = F.p.steps, w = M.min(20, M.floor(100 / all)), x0 = 90 - M.round(all * w / 2), i, x, to = x0 + p * w, dt = E.real - runner.real, go; runner.real = E.real;
    if (runner.x === null || runner.sc !== sc.o || dt < 0 || dt > 0.5) { runner.x = to; runner.sc = sc.o; } go = M.abs(to - runner.x) > 0.6; runner.x += (to - runner.x) * M.min(1, dt * 7); x = runner.x;
    S.stroke(g, x0 - 5, y - 1, all * w + 11, 12, 0, 4, 2, true, true);
    for (i = 0; i < all; i++) { D.rect(g, x0 + i * w, y + 11, w - 1, 5, i < p ? WHITE : DEEP); if (i >= p) D.rect(g, x0 + i * w, y + 11, w - 1, 1, DUST); else D.rect(g, x0 + i * w, y + 15, w - 1, 1, S.ASH); if (R.Grit.h(i, 1, 9) > 0.5) D.rect(g, x0 + i * w + 1 + (i * 5 % M.max(2, w - 4)), y + 15, 2, 1, INK); }
    S.duel(g, x - 5, x + 8, y + 11, go ? M.floor(E.real * 10) : 0);
    T(g, 'YOU', 3, y + 5, p <= 2 ? HIS : BONE); S.big(g, String(p), 23, y + 3, 11, p <= 2 ? HIS : WHITE); T(g, 'GATE', 178, y + 5, GREY, 'right'); S.big(g, String(F.r.steps), 151, y + 3, 11, BONE, { align: 'right' });
  }
  function bar(g, x, y, w, hp, max, lag, c, dead, right) {
    var D = R.D, a = M.round(w * M.max(0, hp) / max), b = M.round(w * M.max(0, lag) / max), i, z, l, e; D.rect(g, x, y + 2, w, 4, DEEP);
    for (i = 0; i < 8; i++) { e = M.floor(R.Grit.h(i, S.beat(), 33) * 3); if (b > a) { l = M.max(0, b - e); D.rect(g, right ? x + w - l : x, y + i, l, 1, dead); } l = M.max(0, a - e); if (l) { D.rect(g, right ? x + w - l : x, y + i, l, 1, c); } }
    for (z = 1; z < max / 5; z++) D.rect(g, x + M.round(w * z * 5 / max), y + 1, 1, 6, INK);
  }
  U.bar = bar;
  var ALL = { hands: true, health: true, tie: true };
  function shows(F) { var d = R.NightRooms.of(F); return d && d.shows ? d.shows(F) : ALL; }      // what a lesson has not told yet is not there
  U.top = function (g, sc) {
    function row(l, x, y, c) { l.filter(function (t, j) { return l.indexOf(t) === j; }).slice(0, 3).forEach(function (t, j) { var m = l.filter(function (q) { return q === t; }).length; R.NightThing(g, t, x + j * 18, y, c, INK); if (m > 1) T(g, String(m), x + 12 + j * 18, y + 4, c); }); }      // the things in somebody's hands
    var D = R.D, L = U.layout(), F = sc.view, y = L.top, i, k, x, n, hot, sh = shows(F); if (!sh.hands) return; S.slab(g, 0, y + L.topH, false);
    if (F.room === 'nave') ground(g, F, y + 1, sc);
    else if (R.NightRooms.of(F) && R.NightRooms.of(F).top) R.NightRooms.of(F).top(g, F, y, sc, U);
    else if (sh.health) {
      S.head(g, 'p', 9, y + 9); bar(g, 17, y + 3, 50, F.p.hp, F.p.max, sc.lag.p, WHITE, DUST); T(g, String(M.max(0, F.p.hp)), 70, y + 4, WHITE);
      if (F.room === 'kiln' || F.room === 'room' || R.NightRooms.of(F)) { S.stroke(g, 163, y, 17, 12, 0, 3, 2, false); S.head(g, 'r', 171, y + 10); bar(g, 113, y + 3, 50, F.r.hp, F.r.max, sc.lag.r, S.ASH, DUST, true); T(g, String(M.max(0, F.r.hp)), 110, y + 4, S.ASH, 'right'); }
      else { T(g, 'TO PULL OUT', 152, y + 4, BONE, 'right'); for (i = 0; i < 3; i++) { x = 157 + i * 7; D.rect(g, x + 1, y + 1, 1, 11, i < F.swords ? WHITE : DEEP); D.rect(g, x, y + 8, 3, 1, i < F.swords ? BONE : DEEP); D.rect(g, x + 1, y + 11, 1, 1, i < F.swords ? BONE : DEEP); } }
    }
    y += 18; n = R.NightThing ? F.r.has : []; T(g, n.length ? 'HAS' : F.free ? '' : 'HE HOLDS', 3, y + 3, GREY); row(n, 22, y + 1, HIS); if (R.NightThing && F.p.has.length) { S.stroke(g, 0, y + 16, 24 + 18 * F.p.has.filter(function (t, j) { return F.p.has.indexOf(t) === j; }).length, 14, 0, 0, 9, false, true); T(g, 'YOU', 3, y + 20, GREY); row(F.p.has, 22, y + 18, WHITE); }
    if (F.watch) { if (F.oath) { T(g, 'BLOWS LEFT', 137, y + 3, GREY, 'right'); for (i = 0; i < 5; i++) D.rect(g, 141 + i * 7, y + 3, 5, 7, i < F.t ? DEEP : BONE); } return; }
    if (F.free) { k = R.NightReadShow.hits(F); if (k !== null) { i = n.filter(function (t, j) { return n.indexOf(t) === j; }).length > 1; if (i) S.stroke(g, 92, y + 16, 70, 14, 0, 0, 8, false, true); T(g, 'HIS HIT: ' + k, i ? 160 : 104, y + (i ? 20 : 3), HIS, 'right'); } T(g, 'ROUND', 137, y + 3, GREY, 'right'); for (i = 0; i < 5; i++) D.rect(g, 141 + i * 7, y + 3, 5, 7, i < F.t ? DEEP : BONE); return; }      // nobody runs out of a blow: how long this round still lasts
    for (i = 0; i < 3; i++) {
      k = KS[i]; x = 62 + i * 40; n = F.r.hand[k]; hot = F.r.glow.indexOf(k) >= 0;
      if (F.room === 'hunt' && F.open.indexOf(k) >= 0) { S.stroke(g, x - 6, y - 1, 40, 13, 0, 5, 6, false, true); S.sign(g, k, x, y, 11, INK); S.cuts(g, x + 15, y + 1, n, 9, INK, DUST, 3); continue; }
      if (hot) { D.rect(g, x - 3, y + 11, 33, 1, FIRE); }
      S.sign(g, k, x, y, 11, !n ? DEEP : hot ? FIRE : BONE); S.cuts(g, x + 15, y + 1, n, 9, hot ? FIRE : BONE, DEEP, 3);
    }
  };

  // ------------------------------------------------------------------ below
  function rects(L) { return [{ k: 'S', x: 2, w: 58 }, { k: 'G', x: 61, w: 58 }, { k: 'F', x: 120, w: 58 }].map(function (b) { b.y = L.cards; b.h = L.cardH; return b; }); }
  // What a card says about its blow: one fact, the one that matters most in this room.
  function fact(F, k, bet) {
    var N = R.Night, w, d = R.NightRooms.of(F); if (d && d.fact) return d.fact(F, k);
    if (F.room === 'nave') { w = N.push(F, 'p', k, bet); return [w + (w > 1 ? ' STEPS' : ' STEP'), w > 1]; }
    if (F.room === 'kiln' && F.p.glow.indexOf(k) >= 0) return ['FELLS HIM', true];
    if (F.room === 'hunt') return F.open.indexOf(k) >= 0 ? ['HURTS HIM', true] : ['+1 HEALTH', false];
    return ['HITS ' + N.weight(F, 'p', k), false];
  }
  // And who lands it if he throws the same.
  function same(F, k) {
    var d = R.NightRooms.of(F), t, b = F.now; if (F.read && b && b.show && !(F.oath && !F.oath.p)) return R.NightReadShow.means(F, k); if (F.read) return ['', false];
    if (F.r.hand[k] > 0 && R.Night.tie(F, k) !== R.Night.plainTie(F, k)) return R.Night.tie(F, k) === 'p' ? ['YOUR COIN', true] : ['HIS COIN', false];      // a coin turns it round, and is spent
    t = d && d.same ? d.same(F, k) : null; if (t) return t; t = R.Night.tie(F, k); return !(F.r.hand[k] > 0) ? ['NO TIE', false] : [t === 'p' ? 'TIE: YOURS' : 'TIE: HIS', t === 'p']; }
  // the three moments at which he may lie: the one it is now in white on black, and a cross (he lied) or a tick (he meant it) for what you have seen there
  function moments(g, L, q) {
    S.paper(g, 1, L.strip - 7, 178, 27, 12, { deep: 1.6 }); q.cells.forEach(function (c, i) { if (c.now) S.stroke(g, 3 + i * 58, L.strip - 5, 57, 13, 0, 0, 7 + i, false, true); }); [1, 2].forEach(function (i) { R.D.rect(g, 2 + i * 58, L.strip - 5, 1, 13, INK); }); q.cells.forEach(function (c, i) { var x = 3 + i * 58, w = R.Font.width(c.s), a = x + ((58 - w - (c.m ? 10 : 0)) >> 1), y = L.strip - 2, k, n = c.now ? WHITE : INK; T(g, c.s, a, y, n);
      if (c.m) for (k = 0; k < 7; k++) { a = x + ((58 - w - 10) >> 1) + w + 3; if (c.m === 'lie') { R.D.rect(g, a + k, y + k, 2, 1, HIS); R.D.rect(g, a + k, y + 6 - k, 2, 1, HIS); } else R.D.rect(g, a + k, k < 3 ? y + 3 + k : y + 7 - k, 2, 2, n); } });
    T(g, q.t, 90, L.strip + 9, DEEP, 'center');
  }
  U.hand = function (g, sc) {
    var D = R.D, N = R.Night, L = U.layout(), F = sc.view, bs = rects(L), i, b, n, dn, f, fg, glow, m, y, dy = sc.slide || 0, w, s, hot;
    g.save(); if (dy) g.translate(0, dy);
    S.slab(g, L.y, 400, true);
    if (sc.strip && sc.strip.cells) moments(g, L, sc.strip); else if (sc.strip) { hot = sc.strip.d === 19; S.paper(g, 1, L.strip - 7, 178, 27, 12, { deep: 1.6 }); T(g, sc.strip.s, 90, L.strip - 2, INK, 'center'); if (hot) S.stroke(g, 6, L.strip + 7, 168, 12, 0, 0, 7, false, true); s = sc.strip.t; if (R.Font.width(s) > 162) s = s.replace('IT MAY BE A TRAP', 'A TRAP?'); T(g, s, 90, L.strip + 9, hot ? WHITE : DEEP, 'center'); }
    for (i = 0; i < 3; i++) {
      b = bs[i]; n = F.p.hand[b.k]; dn = sc.pressed === b.k && n > 0; glow = F.p.glow.indexOf(b.k) >= 0 || F.room === 'hunt' && F.open.indexOf(b.k) >= 0; y = b.y + (dn ? 2 : 0); fg = !n ? DEEP : dn ? BONE : INK;
      S.paper(g, b.x - 1, y, b.w + 1, b.h - 1, 20 + i, { kind: !n ? 1 : dn ? 2 : 0, deep: 2 });
      s = b.h > 76 ? 28 : 24; if (n && glow) S.stroke(g, b.x + 2, y + 4, b.w - 5, s + 2, 0, 0, 11 + i, false, true);
      S.sign(g, b.k, F.free ? b.x + 28 - (s >> 1) : b.x + 4, y + 5, s, n && glow ? (F.room === 'kiln' ? FIRE : WHITE) : fg); if (shows(F).hands && !F.free) S.cuts(g, b.x + 36, y + 8, n, s - 7, n && glow ? WHITE : fg, n ? S.ASH : DEEP, 4);
      y += s + 9; T(g, NAME[b.k], b.x + 28, y, fg, 'center'); f = !n ? ['SPENT', false] : F.read && F.now && F.now.show && !(F.oath && !F.oath.p) && !R.NightReadShow.means(F, b.k)[1] ? [R.NightReadShow.brace(F), false] : fact(F, b.k, sc.bet || (F.now && F.now.bet)); y += 10; w = R.Font.width(f[0]) > 46 ? 2 : 0; if (f[1]) S.stroke(g, b.x + 1 - w, y - 2, b.w - 4 + w, 11, 0, dn ? 5 : 0, 14 + i, false, true); T(g, f[0], b.x + 28, y, !n ? DUST : f[1] ? (dn ? INK : WHITE) : dn ? S.ASH : DEEP, 'center');
      if (n) { y += 11 + M.min(4, (b.h - 68) >> 2); f = same(F, b.k); T(g, f[0], b.x + 28, y, f[1] ? (dn ? WHITE : INK) : dn ? S.ASH : DEEP, 'center'); if (f[1]) D.rect(g, b.x + 4, y + 8, 48, 1, dn ? WHITE : INK); }
    }
    m = sc.more || []; w = m.length ? M.floor(176 / m.length) : 0;
    for (i = 0; i < m.length; i++) { dn = sc.pressed === m[i].id; hot = m[i].on || m[i].hot; S.paper(g, 2 + i * w, L.more + (dn ? 1 : 0), w - 1, L.moreH, 50 + i, { kind: dn ? 2 : hot ? 0 : 3 }); T(g, m[i].s, 2 + i * w + (w >> 1), L.more + 6 + (dn ? 1 : 0), hot && !dn ? INK : m[i].off ? DUST : WHITE, 'center'); }
    if (!m.length && F.room === 'hunt') T(g, 'A HIT FROM HIM TAKES ' + N.weight(F, 'r'), 90, L.more + 5, GREY, 'center');
    else if (!m.length && R.NightRooms.of(F) && R.NightRooms.of(F).foot) T(g, R.NightRooms.of(F).foot(F), 90, L.more + 5, GREY, 'center');
    else if (!m.length && F.room !== 'nave') { T(g, 'A HIT NOW TAKES ' + N.weight(F, 'p'), 90, L.more + 5, GREY, 'center'); }
    else if (!m.length && !F.free) T(g, 'ONE KIND LEFT: NEW HANDS', 90, L.more + 5, GREY, 'center');
    g.restore();
  };
  // One or two rows over the panel: what just happened, or what he says (in the red of his scarf).
  U.rows = function (s, wide) { wide = wide || 168; var ls = R.Font.width(s) <= wide ? [s] : [], q = s.split('. '), i; if (!ls.length) for (i = 0; i < q.length; i++) ls = ls.concat(R.Font.wrap(q[i] + (i < q.length - 1 ? '.' : ''), wide)); return ls; };
  U.line = function (g, sc, y, c) {
    var ls = U.rows(sc.line), i, w, n; if (sc.picking && ls.length > 2) return; n = ls.length; c = c === 18 ? P.cloth[5] : BONE;
    for (i = 0; i < n; i++) { w = M.min(180, (R.Font.width(ls[i]) + 27) >> 3 << 3); S.stroke(g, (180 - w) >> 1, y - (n - i) * 11 - 1, w, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < n; i++) T(g, ls[i], 90, y - (n - i) * 11 + 1, c, 'center');
  };

  // ------------------------------------------------------------------ over him
  U.kneelH = 172;
  function crects() { var E = R.Engine, kn = R.Scenes.nfight.kneel, ks = ['break', 'letup', 'betray'].filter(function (k) { return !kn || kn[k]; }), n = ks.length, b = E.H - M.min(10, E.safe.bottom || 0), h = M.max(54, M.min(60, M.floor((E.H - 150) / 3))), i, o = []; U.kneelH = n * h + 10; for (i = 0; i < n; i++) o.push({ k: ks[i], x: 3, y: b - (n - i) * (h + 2), w: 174, h: h }); return o; }
  // What the deed does to the ground, on the right of its name: [words, half floors down]
  function floor(g, f, y, k) { var i, n = M.abs(f[1]), d = f[1] < 0 ? -1 : 1; T(g, f[0], 172 - (n ? 11 : 0), y, k, 'right'); for (i = 0; i < n; i++) R.D.poly(g, [163, y + 3 - d * 2 + (i - (n - 1) / 2) * 4, 171, y + 3 - d * 2 + (i - (n - 1) / 2) * 4, 167, y + 3 + d * 2 + (i - (n - 1) / 2) * 4], k); }
  U.choices = function (g, sc) {
    function room(r) { var o = sc.kneel[r.k], f = o.floor; return S.fit(o.name, 13, f ? 172 - (f[1] ? 11 : 0) - R.Font.width(f[0]) - 6 - r.x - 9 : 150); }      // the names are all as large as the one with the least room beside its floor
    var rs = crects(), i, j, b, c = sc.kneel, dn, ls, hue, y, h, t, w, q; S.slab(g, rs[0].y - 4, 400, true);
    for (i = 0; i < rs.length; i++) {
      b = rs[i]; dn = sc.pressed === b.k; hue = S.HUE[b.k]; y = b.y + (dn ? 1 : 0); S.paper(g, b.x, y, b.w, b.h, 60 + i, { kind: dn ? 2 : 0, deep: 3 });
      ls = R.Font.wrap(c[b.k].act, 162).slice(0, 2); t = R.Font.wrap(c[b.k].price, 162).slice(0, 2); w = 20; q = b.h - (ls.length + t.length) * 9 < 22 ? 8 : 9;      // four rows on a short phone stand closer; the heading stays as large as the others
      S.stroke(g, b.x - 3, y, 178, w, hue, hue === 2 ? 4 : 3, 21 + i, true, true); h = M.min.apply(null, rs.map(room)); S.big(g, c[b.k].name, b.x + 9, y + 3 + ((w - 7 - h) >> 1), h, hue === 2 ? INK : WHITE); if (c[b.k].floor) floor(g, c[b.k].floor, y + 6, hue === 2 ? INK : WHITE);
      j = b.h - w - 1 - (ls.length + t.length) * q; y += w + (j > 5 ? 2 : j > 1 ? 1 : 0);
      for (h = 0; h < ls.length; h++, y += q) T(g, ls[h], b.x + 7, y, dn ? S.ASH : DEEP); y = b.y + (dn ? 1 : 0) + b.h - 3 - t.length * q; for (h = 0; h < t.length; h++, y += q) T(g, t[h], b.x + 7, y, dn ? WHITE : INK);
    }
  };

  U.hit = function (sc, x, y) {
    var L, i, bs, m, w;
    if (sc.choosing) { bs = crects(); for (i = 0; i < bs.length; i++) if (y >= bs[i].y && y < bs[i].y + bs[i].h + 2) return bs[i].k; return null; }
    if (!sc.picking || sc.cardLines) return null; L = U.layout(); bs = rects(L); m = sc.more || []; w = m.length ? 176 / m.length : 1;
    if (y >= L.cards - 2 && y < L.cards + L.cardH) { for (i = 0; i < 3; i++) if (x < bs[i].x + bs[i].w + 1) return sc.view.p.hand[bs[i].k] > 0 ? bs[i].k : null; return sc.view.p.hand.F > 0 ? 'F' : null; }
    if (m.length && y >= L.more - 1) return m[M.max(0, M.min(m.length - 1, M.floor((x - 2) / w)))].id;
    return null;
  };
  // A sheet of a few lines over the picture. pic: a drawing of its own between the heading and the words.
  U.card = function (g, lines, o) {
    o = o || {}; var E = R.Engine, i, j, w, out = [], h, y, z = S.fit(lines[0], 14, 150, 8), hs = S.wide(lines[0], z) > 152 ? S.wrap(lines[0], z = 11, 150) : [lines[0]], hh = hs.length * (z + 4) + 10;
    for (i = 1; i < lines.length; i++) { w = R.Font.wrap(lines[i], 148); for (j = 0; j < w.length; j++) out.push(w[j]); out.push(null); } out.pop();
    h = hh + out.length * 10 + 12 + (o.pic ? 70 : 0); y = M.round((E.H - U.panelH - h) / 2) + 12; if (o.y) y = o.y; S.stroke(g, -4, y - 5, 190, h + 14, 0, 0, 33, true); S.paper(g, 5, y, 170, h, 32, { deep: 4 });
    for (i = 0; i < hs.length; i++) S.big(g, hs[i], 90, y + 8 + i * (z + 4), z, INK, { align: 'center' }); if (o.pic) o.pic(g, 90, y + hh + 2); y += hh + 4; for (i = 0; i < out.length; i++) if (out[i]) T(g, out[i], 90, y + (o.pic ? 70 : 0) + i * 10, INK, 'center');
    if (o.still) return; y += h - hh - 4; S.stroke(g, 68, y + 1, 44, 13, 0, 0, 5, false, true); if (E.real % 1 < 0.7) T(g, 'TAP', 90, y + 4, WHITE, 'center');
  };
  // Who beats whom, once, as a picture: three signs in a ring
  U.ring = function (g, x, y) {
    S.sign(g, 'S', x - 66, y - 2, 24, INK); S.sign(g, 'F', x + 42, y - 2, 24, INK); S.sign(g, 'G', x - 12, y + 29, 24, INK);
    T(g, 'STRIKE', x - 54, y + 25, INK, 'center'); T(g, 'FEINT', x + 54, y + 25, INK, 'center'); T(g, 'GUARD', x, y + 55, INK, 'center'); T(g, 'BEATS', x, y - 1, DEEP, 'center');
    var A = function (a, b, c, d) { var l = M.sqrt((c - a) * (c - a) + (d - b) * (d - b)), u = (c - a) / l, v = (d - b) / l; R.D.line(g, x + a, y + b, x + c - u * 5, y + d - v * 5, INK, 2.4); R.D.poly(g, [x + c, y + d, x + c - u * 8 - v * 5, y + d - v * 8 + u * 5, x + c - u * 8 + v * 5, y + d - v * 8 - u * 5], INK); };
    A(-36, 11, 37, 11); A(42, 34, 17, 44); A(-17, 44, -42, 34);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
