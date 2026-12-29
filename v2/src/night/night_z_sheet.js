// SHOW ME MY RIVAL 2.0 - his file where he is read from his body: a card with everything on it. Scene 'njournal' (night_journal.js) with other paper; the apex pages and the fights without his body keep theirs.
//   LEAF 0  THE CARD   his class, what your last deed bought, eleven lines about him, each with a scale and a word, and he himself, drawn, with his wounds
//   LEAF 1  THE LINES  what each word does in the fight, in numbers, and what was seen of it
//   LEAF 2  THE LOG    every blow he has thrown tonight, and what was written down after the last room
//   o.self  YOU        the same card about you, counted from what you did; leaf 1 your own blows
// Every line is read out of the fight it stands before (R.NightWatch.traits, words in night_watch_text.js). Red: it is not what it was in the room before; the hollow box is where it stood.
// A new player gets the lines a few at a time (R.First.open): the others are blacked out, and it is a touch on the paper that turns it, so nobody has to read more than the card.
(function (R) {
  'use strict';
  var J = R.Journal, P = R.Profile, S = R.Soot, M = Math, sc = R.Scenes.njournal, draw0 = J.draw, enter0 = sc.enter, up0 = sc.up, KS = ['S', 'G', 'F'], NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, GROUP = { deceit: 1, ada: 1, agg: 1 }, X, T, E;
  function mine(o) { return !!(R.NightWatch.on && o && !o.apex); }
  function red() { return S.HUES[1][3]; }
  function width(s) { return R.Font.width(s); }
  function line(g, y, c) { R.D.rect(g, 8, y, 164, 1, c || S.HUES[0][5]); }
  function para(g, s, x, y, w, c, p) { R.Font.wrap(s, w).forEach(function (r) { T(g, r, x, y, c); y += p; }); return y; }
  function room(id) { return id === 'outer' ? 'GATE' : ((R.Path.ROOMS[id] || {}).name || id.toUpperCase()).replace(/^THE /, '').split(' ')[0].slice(0, 8); }
  function foot(g, s, end) { var i; T(g, s, 8, end - 17, S.DEEP); for (i = 0; i < 9; i++) R.D.rect(g, 164 - i, end - 9 - i, 1 + i, 1, i === 8 ? S.INK : S.GREY); }      // and a corner that wants to be turned
  J.leaves = function (o) { return o.self ? 2 : 3; };

  // ------------------------------------------------------------------ him, drawn: the pixels of his body, in the ink of this paper
  var FIG = {};
  function figure(clip, f) {
    var id = clip + f; if (FIG[id]) return FIG[id]; var im = R.Rig7.still('k4', clip, f), W = im.w >> 1, H = im.h >> 1, x0 = W, x1 = 0, y0 = H, y1 = 0, cv = document.createElement('canvas'), g, x, y, c, l, t;
    function at(X, Y) { return X < 0 || Y < 0 || X >= W || Y >= H ? 0 : im.d[Y * 2 * im.w + X * 2]; }
    function near(X, Y) { return (at(X - 1, Y) ? 1 : 0) + (at(X + 1, Y) ? 1 : 0) + (at(X, Y - 1) ? 1 : 0) + (at(X, Y + 1) ? 1 : 0); }      // loose threads of his cloth are left out
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (at(x, y) && near(x, y)) { x0 = M.min(x0, x); x1 = M.max(x1, x); y0 = M.min(y0, y); y1 = M.max(y1, y); }
    cv.width = x1 - x0 + 1; cv.height = y1 - y0 + 1; g = cv.getContext('2d');
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      c = at(x, y); if (!c || !near(x, y)) continue; l = R.Pal.rgb[c]; l = (l[0] * 0.3 + l[1] * 0.59 + l[2] * 0.11) / 255;
      t = near(x, y) < 4 ? S.INK : l > 0.42 ? S.HUES[0][6] : l > 0.2 ? (x + y & 1 ? S.GREY : S.HUES[0][5]) : l > 0.07 ? (x + y & 1 ? S.INK : S.GREY) : (x + y * 2) % 5 ? S.INK : S.DEEP; R.D.rect(g, x1 - x, y - y0, 1, 1, t);
    }
    return (FIG[id] = { cv: cv, w: cv.width, h: cv.height });
  }

  // ------------------------------------------------------------------ one line: its name, its scale, its word
  // more boxes: worse for whoever stands against it. An arrow: it was less, it was more
  function gauge(g, x, y, n, v, was, c) { var i, d, e = n > 4 ? 4 : 5; for (i = 0; i < n; i++) R.D.rect(g, x + i * e, y + 1, e - 1, 5, i <= v ? c : S.HUES[0][5]); if (was !== null && was !== v) for (i = 0; i < 3; i++) { d = was < v ? i : 2 - i; R.D.rect(g, x + n * e + 3 - d, y + 2 + i, 1 + d * 2, 1, c); } }
  function bad(id, n, v) { return v === null ? null : id === 'mor' ? n - 1 - v : v; }
  function black(g, x, y, w, id) { S.stroke(g, x, y - 1, w, 9, 0, 0, 60 + id % 5, false, true); }
  function rows(g, o, y, t, p, full, ev) {
    var was = {}, open = o.plain && o.open ? o.open : null, n = -1, top = 0, ringed = false, k; (o.linesWas || []).forEach(function (l) { was[l.id] = l.v; }); for (k in open || {}) top = M.max(top, open[k]);
    (o.lines || R.NightWatch.TRAITS.map(function (id) { return { id: id, v: null }; })).forEach(function (l, i) {
      var q = X.TRAITS[l.id], old = was[l.id] === undefined ? null : was[l.id], on = l.v !== null && (!open || open[l.id] !== undefined), c, a, w; if (GROUP[l.id]) { line(g, y - 1); y += 3; }
      if (!on) { T(g, q.name, 8, y, S.GREY); black(g, 68, y, 102, i); y += p; return; }
      if (old !== null && open && open[l.id] === top && top > 2) old = null; c = old !== null && old !== l.v ? red() : S.INK; T(g, q.name, 8, y, S.DEEP); gauge(g, 68, y, q.w.length, bad(l.id, q.w.length, l.v), bad(l.id, q.w.length, old), c); if (!full && c !== S.INK && !ringed && t > 0.6 && width(q.w[l.v]) < 63 && (!open || open[l.id] < top || top < 3)) { ringed = true; w = width(q.w[l.v]); J.ring(g, 168 - w, y - 1, w, 8, red()); } T(g, q.w[l.v], 168, y, c, 'right');
      if (full) { T(g, q.does(l.x, l.v), 12, y + full, S.INK); if (ev && ev[l.id]) T(g, ev[l.id], 12, y + full * 2, S.DUST); }
      // a line that stands open for the first time: the black is pulled off it
      n++; if (!full && open && top > 1 && open[l.id] === top) { a = M.max(0, M.min(1, (t - 0.5 - n * 0.12) / 0.35)); w = M.round(102 * (1 - a)); if (w > 3) black(g, 170 - w, y, w, i); } y += p + (full && ev && ev[l.id] ? full : 0);
    }); return y;
  }

  // ------------------------------------------------------------------ the leaves
  function head(g, o, y, big) {
    var you = !!o.self, C = you ? P.you(o.tale) : P.him(o.m, o.tale, o.was || {}), n = C.id === 'unclassified' ? 0 : 1;
    if (!big) { T(g, big === 0 ? 'WHAT EACH LINE DOES' : 'THE LOG', 8, y + 6, S.INK); T(g, you ? 'YOU' : 'THE RIVAL', 168, y + 6, S.DEEP, 'right'); line(g, y + 16, S.GREY); return y + 21; }
    S.big(g, you ? 'YOU' : 'THE RIVAL', 8, y + 6, 13, S.INK, { dry: 0 }); T(g, 'NIGHT ' + o.night + ', ROOM ' + o.step, 168, y + 10, S.DEEP, 'right'); y += 25;
    S.stroke(g, 2, y - 1, 176, 17, n, n ? 3 : 0, 35, false, true); S.big(g, C.word, 8, y + 2, 11, S.WHITE, { dry: 0 }); return para(g, C.basis + '.', 8, y + 20, 160, S.INK, 9) + 3;
  }
  function said(o) { return (o.said || []).filter(function (s) { return !/^YOU (BROKE|LET|BETRAYED)/.test(s); }); }
  function card(g, o, y, end, t) {
    var small = end - y < 320, d = o.due && X.DUE[o.due], l = said(o), q = o.lines && X.finding(o.lines, o.plain ? o.open : null), f, h, x, i, c, n = { break: 0, letup: 0, betray: 0 }; y = head(g, o, y, 1);
    if (d) { y = para(g, d[o.room === 'nave' && d[1] ? 1 : 0], 8, y, 160, red(), 9) + 3; } line(g, y - 1, S.GREY); y += 4; y = rows(g, o, y, t, small ? 10 : 11) + 1; line(g, y - 1, S.GREY); y += 4;
    if (q) y = para(g, q, 8, y, 160, S.INK, 9) + 2;
    l.forEach(function (s) { y = para(g, s, 8, y, 160, S.INK, 9) + 2; });
    // he himself. The marks sit where it hurts him
    h = end - 16 - y; f = figure('taunt2', 2); if (h > f.h) { i = h >= f.h * 2 ? 2 : 1; x = M.round(40 - f.w * i / 2); c = M.round(y + (h - f.h * i) / 2); g.drawImage(f.cv, x, c, f.w * i, f.h * i); marks(x, c, i); }
    foot(g, 'TOUCH THE PAPER: ITS MEANING', end);
    function marks(x, y0, i) {
      var CR = [[10, 14, 10, 15, 9, 16, 10, 18], [8, 15, 9, 15, 8, 16, 8, 18], [11, 18, 10, 19, 10, 20, 9, 21]], z = [], j = 0, m = o.m.hurt || {}, X1 = 80, p = M.min(24, M.floor(f.h * i / 4)); o.tale.forEach(function (q) { if (q.deed) n[q.deed]++; }); CR.slice(0, n.break).forEach(function (l) { for (var k = 0; k < 8; k += 2) R.D.rect(g, x + l[k] * i, y0 + l[k + 1] * i, i, i, red()); });
      z.push(['MASK', n.break || n.betray ? [n.break ? n.break + (n.break > 1 ? ' CRACKS' : ' CRACK') : '', n.betray ? n.betray + (n.betray > 1 ? ' HOLES' : ' HOLE') : ''].filter(Boolean).join(', ') : 'WHOLE', J.spots.mask, n.break || n.betray]); z.push(['LEFT SHOULDER', m.G ? P.HURT.G : 'SOUND', J.spots.G, m.G]); z.push(['SWORD HAND', m.S ? P.HURT.S : 'SOUND', J.spots.S, m.S]); z.push(['RIGHT KNEE', m.F ? P.HURT.F : 'SOUND', J.spots.F, m.F]);
      z.forEach(function (q) { var yy = y0 + j * p, ax = x + q[2][0] * i, ay = y0 + q[2][1] * i, c = q[3] ? red() : S.GREY, k, len; j++; T(g, p > 17 ? q[0] : q[0].split(' ').pop(), X1, yy, S.DEEP); if (p > 17) T(g, q[1], X1, yy + 9, q[3] ? red() : S.INK); else T(g, q[1].split(',')[0], 168, yy, q[3] ? red() : S.INK, 'right'); len = X1 - 4 - ax; for (k = 0; k < len; k += 2) R.D.rect(g, M.round(ax + k), M.round(ay + (yy + 3 - ay) * k / len), 1, 1, c); R.D.rect(g, ax - 1, ay - 1, 3, 3, c); });
    }
  }
  // the points of the drawing (figure 0) the lines run to, in its own pixels
  J.spots = { mask: [10, 19], G: [18, 26], S: [4, 30], F: [9, 45] };
  function meaning(g, o, y, end, t) {
    var q = [0, 0, 0, 0], n = 0, ev = {}, s = P.seen(o.tale), k, l, p; y = head(g, o, y, 0); o.tale.forEach(function (r) { n += r.b.length; if (r.lied) r.lied.forEach(function (v, i) { q[i] += v; }); });
    if (n) { if (q[0]) ev.deceit = 'TONIGHT SO FAR: ' + q[0] + ' OF ' + n; if (q[1]) ev.intent = 'TONIGHT SO FAR: ' + q[1] + ' OF ' + n; if (q[2]) ev.impulse = 'TONIGHT SO FAR: ' + q[2] + ' OF ' + n; } if (s.mor) ev.mor = s.mor;
    if (end - y < 320) ev = {}; T(g, 'RED: CHANGED SINCE LAST ROOM', 8, y, red()); y += 12; y = rows(g, o, y, t, end - y < 300 ? 20 : 22, 9, ev); l = KS.filter(function (k) { return (o.m.hurt || {})[k]; });
    line(g, y - 1, S.GREY); y += 4; l.forEach(function (k) { if (y < end - 26) { T(g, P.HURT[k] + ': ' + NAME[k] + 'S HIT 1 SOFTER', 8, y, red()); y += 10; } }); if (o.eyes && /^YOU/.test(o.eyes[0])) o.eyes.forEach(function (s) { if (y < end - 26) { T(g, s, 8, y, S.INK); y += 10; } });
    foot(g, 'TOUCH THE PAPER: HIS BLOWS', end);
  }
  function log(g, o, y, end, t) {
    var you = !!o.self, c = { S: 0, G: 0, F: 0 }, hit = { S: 0, G: 0, F: 0 }, n = 0, me = you ? 1 : 0, w = you ? 'p' : 'r', best = 1, last = o.tale.filter(function (q) { return q.deed || q.fell; }).slice(-1)[0], l, z, after = {}, a, b; y = head(g, o, y);
    o.tale.forEach(function (q) { q.b.forEach(function (x, i) { var k = x[me]; c[k]++; n++; if (x[2] === w) hit[k]++; if (i) { a = q.b[i - 1][me]; after[a + k] = (after[a + k] || 0) + 1; } }); }); KS.forEach(function (k) { best = M.max(best, c[k]); });
    KS.forEach(function (k) { S.sign(g, k, 8, y - 2, 12, S.INK); T(g, NAME[k], 24, y + 1, S.INK); R.D.rect(g, 62, y + 1, M.round(38 * c[k] / best), 6, S.GREY); R.D.rect(g, 62, y + 1, M.round(38 * hit[k] / best), 6, red()); T(g, c[k] + ', LANDED ' + hit[k], 168, y + 1, S.INK, 'right'); y += 13; }); y += 2;
    if (!you) KS.forEach(function (k) { a = KS.slice().sort(function (p, q) { return (after[k + q] || 0) - (after[k + p] || 0); })[0]; b = KS.reduce(function (s, q) { return s + (after[k + q] || 0); }, 0); if (b > 3 && after[k + a] * 2 >= b && end - y > 130) { T(g, 'AFTER A ' + NAME[k] + ': ' + NAME[a] + ', ' + after[k + a] + ' OF ' + b, 8, y, S.INK); y += 10; } });
    line(g, y, S.GREY); y += 5; if (last && !you) { z = y; y = para(g, 'ROOM ' + last.step + ', ' + room(last.room) + '. ' + R.Field.line(last), 14, y, 156, red(), 9); y = para(g, R.Field.count(last), 14, y, 156, S.DEEP, 9); R.D.rect(g, 9, z, 2, y - z - 2, red()); y += 3; } line(g, y - 1, S.GREY); y += 4;
    T(g, n ? you ? 'RED: IT HIT HIM' : 'RED: HIT YOU. UNDERLINED: A LIE' : 'NO BLOWS SEEN YET', 8, y, S.DEEP); y += 12; l = []; o.tale.forEach(function (q) { for (a = 0; a < q.b.length; a += 12) l.push([a ? '' : room(q.room), q.b.slice(a, a + 12)]); }); z = M.max(1, M.floor((end - 22 - y) / 13));
    l = l.slice(-z); if (l.length && !l[0][0]) l[0][0] = '...'; l.forEach(function (r) { T(g, r[0], 8, y, S.DEEP); r[1].forEach(function (s, j) { S.sign(g, s[me], 58 + j * 9, y - 1, 9, s[2] === w ? red() : S.DUST); if (!you && s.indexOf('l') > 2) R.D.rect(g, 61 + j * 9, y + 8, 3, 1, S.INK); }); y += 13; });
    if (!you && end - 22 - y > 66) { line(g, y, S.GREY); y += 5; T(g, 'HIS LEAN, AS FAR AS IT GOES', 8, y, S.DEEP); KS.forEach(function (k, i) { var f = figure('rk_watch', i + 1), x = 32 + i * 53; g.drawImage(f.cv, M.round(x - f.w / 2), y + 54 - f.h); T(g, NAME[k], x, y + 57, S.INK, 'center'); }); }
    foot(g, you ? 'TOUCH THE PAPER: BACK' : 'TOUCH THE PAPER: THE CARD', end);
  }
  function you(g, o, y, end) {
    var p; y = head(g, o, y, 1); line(g, y - 1, S.GREY); y += 4; p = end - y < 200 ? 21 : 24;
    X.you(o.tale).forEach(function (l, i) { if (i === 3) { line(g, y - 1); y += 3; } T(g, l[0], 8, y, S.DEEP); if (l[2] === null) T(g, 'NOT ENOUGH SEEN', 168, y, S.GREY, 'right'); else { gauge(g, 68, y, l[1].length, l[0] === 'MORALITY' ? l[1].length - 1 - l[2] : l[2], null, S.INK); T(g, l[1][l[2]], 168, y, S.INK, 'right'); if (l[3]) T(g, l[3], 12, y + 9, S.INK); } y += l[2] === null ? 13 : p; });
    if (o.night > 1 && end - y > 40) { line(g, y - 1, S.GREY); y += 5; para(g, 'TOMORROW NIGHT THE LAST FIVE ARE HIS.', 8, y, 164, S.DEEP, 10); } foot(g, 'TOUCH THE PAPER: YOUR BLOWS', end);
  }
  J.draw = function (g, o, t, end) {
    if (!mine(o)) { draw0(g, o, t, end); return; } E = R.Engine; X = R.NightWatchText; if (!J.booted) { J.boot(); J.booted = true; } T = R.NightUI.T; var top = 2 + (E.safe.top || 0), l = o.leaf || 0;
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, end - top, 91, { deep: 4 }); (o.self ? [you, log] : [card, meaning, log])[M.min(l, J.leaves(o) - 1)](g, o, top, end, t);
  };
  sc.enter = function (o) { enter0.call(sc, o); if (mine(o)) o.leaf = 0; };
  sc.up = function (x, y) {
    var o = sc.o, k; if (!mine(o) || o.crown) { up0.call(sc, x, y); return; } k = R.NightMap.hitB(sc.b, x, y);
    if (!k && !sc.p && y < sc.b[0].y - 4 && sc.t > 0.3) { o.leaf = ((o.leaf || 0) + 1) % J.leaves(o); try { R.Audio.sfx('page'); } catch (e) { /* silent */ } return; } k = o.self; up0.call(sc, x, y); if (k !== o.self) o.leaf = 0;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
