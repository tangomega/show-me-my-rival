// SHOW ME MY RIVAL 2.0 - your journal on the Rival: one page a room (scene 'njournal'; also over a fight, from the menu in the corner). R.Journal.draw(g, o, t, bottom)
// A list of what he is, written in by hand: a value that has changed is struck out and the new one stands beside it, ringed. Under it what he was seen doing, and every blow he has thrown tonight.
// ONLY WHAT IS SO: each line about him is a setting of profile.rule.js, each line about you a count of what you did (profile_class.rule.js). Nothing here says what he will throw next.
//   o: { m: his profile in here, was: { line: its old value } what is new since the last page, why: { line: [cause] }, here: the line this room has changed, room, step, night, tale: [{ room, b: ['SGp', ..] his blow, yours, who landed, deed }], habits: R.Night.known(), mine: your habits as counts, dropped, hp, has: [things], self: true for the page about you }
(function (R) {
  'use strict';
  var J = R.Journal = {}, S = R.Soot, M = Math, P = R.Profile, KS = ['S', 'G', 'F'], E, T;
  var RED = 0; function red() { return S.HUES[1][3]; }
  function wob(s, i) { var h = 7, k; for (k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) & 1023; return ((h >> i) & 3) - 1 >> 1; }
  // words by hand: every word sits a little higher or lower than the line
  function pen(g, s, x, y, c, right) { var q = s.split(' '), i, w = R.Font.width(s); if (right) x -= w; for (i = 0; i < q.length; i++) { T(g, q[i], x, y + wob(q[i] + i, 1), c); x += R.Font.width(q[i] + ' '); } return w; }
  function strike(g, x, y, w, c) { var i; for (i = 0; i < w; i++) R.D.rect(g, x + i, y + 3 - M.round(i / w * 2) + (R.Grit.h(i >> 2, x, 5) > 0.6 ? 1 : 0), 1, 1, c); for (i = 0; i < w - 3; i++) R.D.rect(g, x + 1 + i, y + 4 + (R.Grit.h(i >> 2, x, 8) > 0.6 ? -1 : 0), 1, 1, c); }
  function ring(g, x, y, w, h, c) { var a, n = 90; for (a = 0; a < n; a++) { var u = a / n * M.PI * 2.16 - 0.5, k = 1 + a / n * 0.06; R.D.rect(g, M.round(x + w / 2 + M.cos(u) * (w / 2 + 3) * k), M.round(y + h / 2 + M.sin(u) * (h / 2 + 2) * k), 1, 1, c); } }
  J.pen = pen; J.strike = strike;
  function rname(id) { return !id ? 'OUTSIDE' : id === 'gate' ? 'THE LAST DOOR' : (R.Path.ROOMS[id] || { name: id.toUpperCase() }).name.replace(/^THE /, ''); }
  var CAUSE = { break: 'BROKEN', letup: 'LET UP', betray: 'BETRAYED', drops: '3 HABITS BEATEN', opens: '3 HANDS OPENED ALIKE', time: '' };
  J.sum = function (tale) { var c = { S: 0, G: 0, F: 0, n: 0, to: { S: 0, G: 0, F: 0 }, of: { S: 0, G: 0, F: 0 } }; tale.forEach(function (q) { q.b.forEach(function (b) { c[b[0]]++; c.n++; c.of[b[1]]++; if (b[2] === 'p') c.to[b[1]]++; }); }); return c; };
  // the same blows from the other side: yours first, and red is what landed on him
  function turn(q) { return { room: q.room, b: q.b.map(function (x) { return x[1] + x[0] + (x[2] === 'p' ? 'r' : 'p'); }) }; }
  // o.apex: the seventh fight has a page of its own (apex.js). o.crown: he is beaten, and his last word goes to you
  J.draw = function (g, o, t, end) { if (!E) J.boot();
    if (o.apex && !o.self) { R.Apex.draw(g, o, t, end); return; }
    var top = 2 + (E.safe.top || 0), y = top, h = end - top, tall = h > 330, i, k, v, w, x, q, c, n, ls, you = !!o.self, f = you ? P.file(o.tale) : null, m = you ? f.m : o.m, was = you ? {} : o.was || {}, C = you ? P.you(o.tale) : P.him(o.m, o.tale, was), ln = tall ? 10 : 9, z;
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, h, 91, { deep: 4 }); for (i = top + 34; i < end - 6; i += ln) R.D.rect(g, 6, i + 8, 167, 1, S.HUES[0][5]);
    // head
    S.big(g, you ? 'YOU' : 'THE RIVAL', 8, y + 6, 13, S.INK, { dry: 0 }); T(g, 'NIGHT ' + o.night + ', ROOM ' + o.step, 172, y + 6, S.DEEP, 'right'); pen(g, rname(o.room), 172, y + 15, S.INK, true); y += 25;
    // the classification, and what it rests on
    n = C.id === 'unclassified' ? 0 : 1; S.stroke(g, 2, y - 1, 176, 17, n, n ? 3 : 0, 35, false, true); if (o.crown) { w = R.Font.width(C.word); T(g, C.word, 8, y + 4, S.WHITE); R.D.rect(g, 6, y + 7, M.round((w + 4) * M.max(0, M.min(1, (t - 0.8) / 0.4))), 1, S.WHITE); if (t > 1.6) S.big(g, o.crown, 171, y + 2, S.fit(o.crown, 11, 154 - w), S.WHITE, { align: 'right', dry: 0 }); }
    else { S.big(g, C.word, 8, y + 2, 11, S.WHITE, { dry: 0 }); T(g, C.trend, 171, y + 4, S.WHITE, 'right'); } y += 19;
    R.Font.wrap('BASIS: ' + C.basis + '.', 164).forEach(function (s) { pen(g, s, 8, y, S.INK); y += ln; }); pen(g, 'CONFIDENCE: ' + C.sure, 8, y, S.INK); y += ln + 1; R.D.rect(g, 8, y - 1, 150, 1, S.GREY); y += 2;
    function row(name, word, old, does, mark, note) {
      pen(g, name, 8, y, S.DEEP); w = R.Font.width(word); x = 172 - w; if (old && t > 0.5) ring(g, x, y - 1, w, 8, red()); pen(g, word, x, y, old && t > 0.5 ? red() : S.INK); if (old) { w = R.Font.width(old); T(g, old, x - w - 7, y, S.GREY); strike(g, x - w - 8, y, w + 2, red()); } else if (mark) { w = R.Font.width('HERE'); T(g, 'HERE', x - w - 6, y, red()); }
      y += ln; if (does) { ls = R.Font.wrap(does + (note ? ' (' + note + ')' : ''), 158); ls.forEach(function (s) { pen(g, s, 14, y, S.INK); y += ln; }); }
    }
    if (you) P.ORDER.forEach(function (k) { if (k === 'lie' && !m.lie) return; row(P.NAMES[k], m[k] === null ? 'UNKNOWN' : P.word(k, m[k])[0], null, f.does[k] || null, false); }); else P.ORDER.forEach(function (k) { if (k === 'lie' && !m.lie && was.lie === undefined) return; v = P.word(k, m[k]); q = was[k] !== undefined && was[k] !== m[k] ? P.word(k, was[k])[0] : null; row(P.NAMES[k], v[0], q, P.idle(k, m[k]) ? null : v[1], o.here === k, null); });
    if (you) row('FALLS', f.falls ? String(f.falls) : 'NONE', null, null, false); else { q = KS.filter(function (k) { return m.hurt[k]; }); if (q.length) { q.forEach(function (k) { n = was.hurt !== undefined && k === o.fresh; row(k === q[0] ? P.NAMES.hurt : '', P.LIMB[k] + ', ' + rname(m.hurt[k]), n ? ' ' : null, null, false); pen(g, 'HIS ' + R.NightUI.NAME[k] + 'S HIT 1 SOFTER', 14, y, S.INK); y += ln; }); } else row(P.NAMES.hurt, 'NONE', null, null, false); }
    y += 2; R.D.rect(g, 8, y - 1, 150, 1, S.GREY); y += 3;
    // what was seen
    c = J.sum(you ? o.tale.map(turn) : o.tale); pen(g, you ? 'BLOWS THROWN' : 'BLOWS SEEN', 8, y, S.DEEP); x = 84; KS.forEach(function (k) { S.sign(g, k, x, y - 2, 10, S.INK); T(g, String(c[k]), x + 13, y, S.INK); x += 31; }); y += ln + 1;
    pen(g, 'HABITS', 8, y, S.DEEP); n = 0; ((you ? o.mine : o.habits) || []).forEach(function (q) { x = 48; pen(g, R.NightUI.HE[q.sit] + ':', x, y, S.INK); S.sign(g, q.k, 128, y - 2, 10, S.INK); T(g, q.n + ' OF ' + q.of, 172, y, S.INK, 'right'); y += ln + 1; n++; }); if (!n) { pen(g, you ? 'NONE FOUND YET' : 'NONE SEEN TWICE YET', 48, y, S.GREY); y += ln + 1; }
    (!you && o.dropped || []).slice(-2).forEach(function (q) { x = 14; w = R.Font.width(R.NightUI.HE[q[0]]); T(g, R.NightUI.HE[q[0]], x, y, S.GREY); S.sign(g, q[1], x + w + 6, y - 2, 10, S.GREY); strike(g, x - 1, y, w + 20, red()); T(g, 'DROPPED', 172, y, red(), 'right'); y += ln + 1; });
    q = KS.slice().filter(function (k) { return c.of[k] > 2; }).sort(function (a, b) { return c.to[b] / c.of[b] - c.to[a] / c.of[a]; })[0]; if (q && c.n > 7) { pen(g, 'LOSES MOST TO', 8, y, S.DEEP); S.sign(g, q, 84, y - 2, 10, S.INK); T(g, c.to[q] + ' OF ' + c.of[q], 97, y, S.INK); y += ln + 1; }
    // every blow he threw, a row a room; one that landed on you stands in red
    n = M.max(0, M.floor((end - 7 - y) / 11)); q = (you ? o.tale.map(turn) : o.tale).filter(function (q) { return q.b.length; }).slice(-n); if (n && q.length) q.forEach(function (r) { T(g, rname(r.room), 8, y + 2, S.DEEP); var b = r.b.slice(-11); b.forEach(function (s, i) { S.sign(g, s[0], 78 + i * 8, y, 8, s[2] === 'r' ? red() : S.GREY); }); y += 11; });
    // a sketch of him, with a cross where he is hurt, and what can be counted on him
    k = end - 8; if (!you && k - y > 54) {
      g.save(); g.translate(134, k); g.scale(3, 3); S.him(g, 0, 0); g.restore(); KS.forEach(function (q, i) { if (!m.hurt[q]) return; var a = [[116, -21], [146, -27], [138, -5]][i], j; for (j = -3; j < 4; j++) { R.D.rect(g, a[0] + j, k + a[1] + j, 2, 1, red()); R.D.rect(g, a[0] + j, k + a[1] - j, 2, 1, red()); } });
      if (o.hp) { pen(g, 'HEALTH ' + o.hp, 14, k - 36, S.INK); pen(g, o.has && o.has.length ? 'CARRIES' : 'CARRIES NOTHING', 14, k - 22, S.INK); (o.has || []).slice(0, 3).forEach(function (t, i) { R.NightThing(g, t, 62 + i * 15, k - 25, S.INK, S.WHITE); }); }
    }
  };
  function go() { var o = sc.o; if (o.crown && !o.self) { J.flip(o); sc.t = 0; sc.b[0].s = 'GO ON'; return; } o.done(); }
  var sc = {
    enter: function (o) { E = R.Engine; T = R.NightUI.T; sc.o = o; sc.t = 0; sc.p = null; var y = E.H - 24 - M.min(8, E.safe.bottom || 0); sc.b = [{ id: 'you', s: 'MY OWN FILE', x: 3, y: y, w: 86, h: 21, soft: true }, { id: 'go', s: o.button || 'GO IN', x: 91, y: y, w: 86, h: 21 }]; o.self = false; if (o.crown) sc.b = [{ id: 'go', s: o.button, x: 3, y: y, w: 174, h: 21 }]; try { R.Audio.sfx('page'); } catch (e) { /* silent */ } },
    update: function (dt) { var a = sc.t; sc.t += dt; if (a < 0.5 && sc.t >= 0.5 && sc.o.was && Object.keys(sc.o.was).length) try { R.Audio.sfx('type'); } catch (e) { /* silent */ } },
    draw: function (g) { J.draw(g, sc.o, sc.t, sc.b[0].y - 2); sc.b.forEach(function (b) { R.NightMap.button(g, b, sc.p === b.id); }); },
    down: function (x, y) { sc.p = R.NightMap.hitB(sc.b, x, y); }, up: function (x, y) { var k = R.NightMap.hitB(sc.b, x, y), p = sc.p; sc.p = null; if (k && k === p && sc.t > 0.3) { if (k === 'you') { J.flip(sc.o); sc.b[0].s = sc.o.self ? 'HIS FILE' : 'MY OWN FILE'; return; } try { R.Audio.sfx('select'); } catch (e) { /* silent */ } go(); } }, key: function () { if (sc.t > 0.3) go(); }
  };
  J.flip = function (o) { o.self = !o.self; try { R.Audio.sfx('page'); } catch (e) { /* silent */ } };
  J.boot = function () { E = R.Engine; T = R.NightUI.T; };
  R.Scenes = R.Scenes || {}; R.Scenes.njournal = sc;
})(globalThis.RIVAL = globalThis.RIVAL || {});
